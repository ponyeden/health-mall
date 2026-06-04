import { Injectable } from '@nestjs/common';
import { CommissionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { PartnerService } from '../partner/partner.service';
import { DEFAULT_REGION_CODE } from '../shared/fees';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly partner: PartnerService,
  ) {}

  listOrders() {
    return this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { user: { select: { openid: true, phone: true } } },
    });
  }

  ship(orderId: string, expressNo: string) {
    return this.orders.ship(orderId, expressNo);
  }

  verifyPickup(pickupCode: string, providerId: string) {
    return this.orders.verifyPickup(pickupCode, providerId);
  }

  listCommissions() {
    return this.prisma.commission.findMany({
      orderBy: { createdAt: 'desc' },
      take: 300,
      include: {
        user: { select: { shareCode: true, phone: true } },
        order: { select: { orderNo: true } },
      },
    });
  }

  markCommissionPaid(commissionId: string) {
    return this.prisma.commission.update({
      where: { id: commissionId },
      data: { status: CommissionStatus.paid, paidAt: new Date() },
    });
  }

  getStore() {
    return this.prisma.storeProvider.findUnique({
      where: { regionCode: DEFAULT_REGION_CODE },
    });
  }

  restock() {
    return this.prisma.storeProvider.update({
      where: { regionCode: DEFAULT_REGION_CODE },
      data: { microStock: { increment: 30 } },
    });
  }

  approvePartner(userId: string) {
    return this.partner.approve(userId);
  }
}
