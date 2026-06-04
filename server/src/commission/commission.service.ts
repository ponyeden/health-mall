import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CommissionKind,
  CommissionStatus,
  Order,
  OrderStatus,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RiskService } from '../risk/risk.service';
import {
  FIXED_REWARDS,
  ROUND1_REWARDS,
  round1TargetCount,
} from '../shared/commission-rules';
import { COMMUNITY_FEE, REGION_SUBSIDY } from '../shared/fees';

@Injectable()
export class CommissionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly risk: RiskService,
    private readonly config: ConfigService,
  ) {}

  async distributeForOrder(order: Order) {
    if (!order.inviterId) {
      await this.addRegionSubsidy(order);
      return;
    }
    const [inviter, buyer] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: order.inviterId } }),
      this.prisma.user.findUniqueOrThrow({ where: { id: order.userId } }),
    ]);
    const selfBrush = this.risk.evaluate(inviter, buyer, order);
    if (selfBrush) {
      await this.prisma.order.update({
        where: { id: order.id },
        data: { round1Invalid: true },
      });
      await this.createFixedCommission(order, inviter.id);
    } else {
      await this.processInviterReward(order, inviter.id);
    }
    await this.addCommunityFee(order);
    await this.addRegionSubsidy(order);
  }

  private async processInviterReward(order: Order, inviterId: string) {
    const progress = await this.prisma.inviterRoundProgress.upsert({
      where: {
        inviterId_productType: { inviterId, productType: order.productType },
      },
      create: { inviterId, productType: order.productType },
      update: {},
    });
    if (progress.round1Done) {
      await this.createFixedCommission(order, inviterId);
      return;
    }
    const nextSeq = progress.round1Count + 1;
    const rewards = ROUND1_REWARDS[order.productType];
    const amount = rewards[nextSeq - 1];
    if (amount == null) {
      await this.createFixedCommission(order, inviterId);
      return;
    }
    await this.prisma.$transaction([
      this.prisma.commission.create({
        data: {
          orderId: order.id,
          userId: inviterId,
          productType: order.productType,
          kind: CommissionKind.round1_reward,
          amount,
          status: CommissionStatus.frozen,
          roundSeq: nextSeq,
        },
      }),
      this.prisma.inviterRoundProgress.update({
        where: { id: progress.id },
        data: {
          round1Count: nextSeq,
          round1Done: nextSeq >= round1TargetCount(order.productType),
        },
      }),
    ]);
  }

  private async createFixedCommission(order: Order, inviterId: string) {
    await this.prisma.commission.create({
      data: {
        orderId: order.id,
        userId: inviterId,
        productType: order.productType,
        kind: CommissionKind.fixed_reward,
        amount: FIXED_REWARDS[order.productType],
        status: CommissionStatus.frozen,
      },
    });
  }

  private async addCommunityFee(order: Order) {
    if (!order.inviterId) return;
    const inviter = await this.prisma.user.findUnique({ where: { id: order.inviterId } });
    if (!inviter) return;
    let partnerId: string | null = null;
    if (inviter.role === UserRole.community_partner) {
      partnerId = inviter.id;
    } else {
      const member = await this.prisma.communityMember.findFirst({
        where: { userId: inviter.id },
        include: { community: true },
      });
      partnerId = member?.community.partnerId ?? null;
    }
    if (!partnerId) return;
    const app = await this.prisma.partnerApplication.findUnique({
      where: { userId: partnerId },
    });
    if (!app || app.status !== 'approved' || !app.agreementSigned) return;
    await this.prisma.commission.create({
      data: {
        orderId: order.id,
        userId: partnerId,
        productType: order.productType,
        kind: CommissionKind.community_fee,
        amount: COMMUNITY_FEE[order.productType],
        status: CommissionStatus.frozen,
      },
    });
  }

  private async addRegionSubsidy(order: Order) {
    if (!order.providerId) return;
    const provider = await this.prisma.storeProvider.findUnique({
      where: { id: order.providerId },
    });
    if (!provider) return;
    const storeUser = await this.prisma.user.findFirst({
      where: { openid: 'store_operator_guan', lockedStoreId: provider.id },
    });
    if (!storeUser) return;
    const userId = storeUser.id;
    await this.prisma.commission.create({
      data: {
        orderId: order.id,
        userId,
        productType: order.productType,
        kind: CommissionKind.region_subsidy,
        amount: REGION_SUBSIDY[order.productType],
        status: CommissionStatus.frozen,
        note: '区域物流与售后服务补贴',
      },
    });
  }

  async listByUser(userId: string) {
    return this.prisma.commission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { order: { select: { orderNo: true, productType: true, status: true } } },
    });
  }

  async unfreezeEligible() {
    const days = Number(this.config.get('COMMISSION_FREEZE_DAYS') ?? 7);
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const orders = await this.prisma.order.findMany({
      where: {
        status: { in: [OrderStatus.received, OrderStatus.completed] },
        receivedAt: { lte: cutoff },
      },
      select: { id: true },
    });
    const orderIds = orders.map((o) => o.id);
    if (!orderIds.length) return { count: 0 };
    const result = await this.prisma.commission.updateMany({
      where: { orderId: { in: orderIds }, status: CommissionStatus.frozen },
      data: { status: CommissionStatus.unfrozen, unfrozenAt: new Date() },
    });
    await this.prisma.order.updateMany({
      where: { id: { in: orderIds }, status: OrderStatus.received },
      data: { status: OrderStatus.completed },
    });
    return { count: result.count };
  }
}
