import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, ProductType, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CommissionService } from '../commission/commission.service';
import { UsersService } from '../users/users.service';
import { RegionService } from '../region/region.service';
import { randomBytes } from 'crypto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commission: CommissionService,
    private readonly users: UsersService,
    private readonly region: RegionService,
    private readonly config: ConfigService,
  ) {}

  private genOrderNo() {
    return `HM${Date.now()}${randomBytes(2).toString('hex')}`;
  }

  private genPickupCode() {
    return randomBytes(4).toString('hex').toUpperCase();
  }

  async create(
    userId: string,
    data: {
      productType: ProductType;
      receiverName?: string;
      receiverPhone: string;
      receiverAddress: string;
      preferPickup?: boolean;
    },
  ) {
    const product = await this.prisma.product.findUnique({
      where: { type: data.productType },
    });
    if (!product) throw new BadRequestException('商品不存在');
    const user = await this.users.getById(userId);
    const fulfillment = await this.region.resolveFulfillment(
      data.receiverAddress,
      !!data.preferPickup,
    );
    const inviterId = user.inviterId ?? undefined;
    const pickupCode =
      fulfillment.channel === 'store_pickup' ? this.genPickupCode() : undefined;
    return this.prisma.order.create({
      data: {
        orderNo: this.genOrderNo(),
        userId,
        productType: data.productType,
        amount: product.price,
        inviterId,
        receiverName: data.receiverName,
        receiverPhone: data.receiverPhone,
        receiverAddress: data.receiverAddress,
        regionCode: fulfillment.regionCode,
        fulfillChannel: fulfillment.channel,
        providerId: fulfillment.providerId,
        pickupCode,
        status: OrderStatus.pending_pay,
      },
    });
  }

  async mockPay(orderId: string) {
    if (this.config.get('MOCK_WX_PAY') !== 'true') {
      throw new BadRequestException('未开启模拟支付');
    }
    return this.markPaid(orderId, `mock_${Date.now()}`);
  }

  async markPaid(orderId: string, transactionId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('订单不存在');
    if (order.status !== OrderStatus.pending_pay) return order;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.payNotify.create({
        data: { orderId, transactionId, rawPayload: '{}' },
      });
      const o = await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.paid,
          paidAt: new Date(),
        },
      });
      await tx.user.update({
        where: { id: order.userId },
        data: { role: UserRole.experience_officer },
      });
      if (!o.providerId) {
        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.routing },
        });
      }
      return tx.order.findUniqueOrThrow({ where: { id: orderId } });
    });

    await this.commission.distributeForOrder(updated);
    return updated;
  }

  listByUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  getOne(id: string, userId?: string) {
    return this.prisma.order.findFirst({
      where: userId ? { id, userId } : { id },
    });
  }

  async confirmReceive(id: string, userId: string) {
    const order = await this.prisma.order.findFirst({ where: { id, userId } });
    if (!order) throw new NotFoundException('订单不存在');
    if (!['shipped', 'paid', 'routing'].includes(order.status)) {
      throw new BadRequestException('当前状态不可确认收货');
    }
    return this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.received,
        receivedAt: new Date(),
      },
    });
  }

  async ship(orderId: string, expressNo: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('订单不存在');
    const data: { expressNo: string; shippedAt: Date; status: OrderStatus } = {
      expressNo,
      shippedAt: new Date(),
      status: OrderStatus.shipped,
    };
    if (order.fulfillChannel === 'hq_express') {
      data.status = OrderStatus.shipped;
    }
    return this.prisma.order.update({ where: { id: orderId }, data });
  }

  async verifyPickup(pickupCode: string, providerId: string) {
    const order = await this.prisma.order.findFirst({
      where: { pickupCode, providerId },
    });
    if (!order) throw new NotFoundException('提货码无效');
    if (order.status === OrderStatus.received) return order;

    const provider = await this.prisma.storeProvider.findUnique({
      where: { id: providerId },
    });
    if (!provider || provider.microStock < 1) {
      throw new BadRequestException('门店库存不足');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.storeProvider.update({
        where: { id: providerId },
        data: { microStock: { decrement: 1 } },
      });
      return tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.received,
          receivedAt: new Date(),
          verifiedAt: new Date(),
        },
      });
    });
  }
}
