import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CommissionStatus, UserRole } from '@prisma/client';
import { randomBytes } from 'crypto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private genShareCode(): string {
    return randomBytes(4).toString('hex');
  }

  async findOrCreateByOpenid(openid: string, inviterShareCode?: string) {
    let inviterId: string | undefined;
    if (inviterShareCode) {
      const inviter = await this.prisma.user.findUnique({ where: { shareCode: inviterShareCode } });
      if (inviter) inviterId = inviter.id;
    }
    const defaultStore = await this.prisma.storeProvider.findFirst({
      where: { active: true },
      orderBy: { createdAt: 'asc' },
    });
    const existing = await this.prisma.user.findUnique({ where: { openid } });
    if (existing) {
      const patch: { inviterId?: string; lockedStoreId?: string } = {};
      if (!existing.inviterId && inviterId) patch.inviterId = inviterId;
      if (!existing.lockedStoreId && defaultStore) patch.lockedStoreId = defaultStore.id;
      if (Object.keys(patch).length) {
        return this.prisma.user.update({ where: { id: existing.id }, data: patch });
      }
      return existing;
    }
    return this.prisma.user.create({
      data: {
        openid,
        shareCode: this.genShareCode(),
        inviterId,
        lockedStoreId: defaultStore?.id,
      },
    });
  }

  async getById(id: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id } });
  }

  async getProfile(userId: string) {
    const user = await this.getById(userId);
    const [frozen, unfrozen] = await Promise.all([
      this.prisma.commission.aggregate({
        where: { userId, status: CommissionStatus.frozen },
        _sum: { amount: true },
      }),
      this.prisma.commission.aggregate({
        where: { userId, status: CommissionStatus.unfrozen },
        _sum: { amount: true },
      }),
    ]);
    const progress = await this.prisma.inviterRoundProgress.findMany({
      where: { inviterId: userId },
    });
    return {
      id: user.id,
      role: user.role,
      shareCode: user.shareCode,
      phone: user.phone,
      frozenAmount: Number(frozen._sum.amount ?? 0),
      withdrawableAmount: Number(unfrozen._sum.amount ?? 0),
      roundProgress: progress.map((p) => ({
        productType: p.productType,
        round1Count: p.round1Count,
        round1Done: p.round1Done,
        target: p.productType === 'milk' ? 3 : 2,
      })),
    };
  }

  async bindPhone(userId: string, phone: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { phone } });
  }

  async promoteToExperienceOfficer(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: UserRole.experience_officer },
    });
  }
}
