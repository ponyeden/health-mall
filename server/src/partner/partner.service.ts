import { BadRequestException, Injectable } from '@nestjs/common';
import { PartnerApplicationStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProductType } from '@prisma/client';

@Injectable()
export class PartnerService {
  constructor(private readonly prisma: PrismaService) {}

  async apply(userId: string, wecomScreenshot?: string) {
    const progress = await this.prisma.inviterRoundProgress.findMany({
      where: { inviterId: userId },
    });
    const milkDone = progress.find(
      (p) => p.productType === ProductType.milk && p.round1Done,
    );
    const igDone = progress.find(
      (p) => p.productType === ProductType.ig && p.round1Done,
    );
    if (!milkDone && !igDone) {
      throw new BadRequestException('请先完成任意产品第一轮分享成长礼金');
    }
    return this.prisma.partnerApplication.upsert({
      where: { userId },
      create: { userId, wecomScreenshot, status: PartnerApplicationStatus.pending },
      update: { wecomScreenshot, status: PartnerApplicationStatus.pending },
    });
  }

  async signAgreement(userId: string) {
    return this.prisma.partnerApplication.update({
      where: { userId },
      data: { agreementSigned: true },
    });
  }

  approve(userId: string) {
    return this.prisma.$transaction([
      this.prisma.partnerApplication.update({
        where: { userId },
        data: {
          status: PartnerApplicationStatus.approved,
          reviewedAt: new Date(),
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { role: UserRole.community_partner },
      }),
    ]);
  }

  createCommunity(partnerId: string, name: string) {
    return this.prisma.community.create({
      data: { partnerId, name, memberCount: 0 },
    });
  }

  joinCommunity(communityId: string, userId: string) {
    return this.prisma.communityMember.create({
      data: { communityId, userId },
    });
  }
}
