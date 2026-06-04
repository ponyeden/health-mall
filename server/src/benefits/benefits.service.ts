import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RegionService } from '../region/region.service';

@Injectable()
export class BenefitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly region: RegionService,
  ) {}

  async redeemEmptyCan(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) throw new BadRequestException('订单不存在');
    if (!this.region.isGuanAnAddress(order.receiverAddress)) {
      throw new BadRequestException('仅固安本县系统订单可享空罐回购');
    }
    if (!['received', 'completed'].includes(order.status)) {
      throw new BadRequestException('订单未完成，不可兑换');
    }
    const exists = await this.prisma.emptyCanRedemption.findUnique({
      where: { orderId },
    });
    if (exists) throw new BadRequestException('该订单已兑换过');
    return this.prisma.emptyCanRedemption.create({
      data: { orderId, userId, amount: 10 },
    });
  }
}
