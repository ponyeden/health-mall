import { Injectable } from '@nestjs/common';
import { FulfillChannel } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DEFAULT_REGION_CODE, GUAN_COUNTY_KEYWORDS } from '../shared/fees';

@Injectable()
export class RegionService {
  constructor(private readonly prisma: PrismaService) {}

  isGuanAnAddress(address: string): boolean {
    return GUAN_COUNTY_KEYWORDS.some((k) => address.includes(k));
  }

  async getDefaultProvider() {
    return this.prisma.storeProvider.findUnique({
      where: { regionCode: DEFAULT_REGION_CODE },
    });
  }

  async resolveFulfillment(address: string, preferPickup: boolean) {
    const inGuan = this.isGuanAnAddress(address);
    const provider = await this.getDefaultProvider();
    if (!inGuan || !provider) {
      return {
        regionCode: null as string | null,
        providerId: null as string | null,
        channel: FulfillChannel.hq_express,
      };
    }
    return {
      regionCode: provider.regionCode,
      providerId: provider.id,
      channel: preferPickup ? FulfillChannel.store_pickup : FulfillChannel.store_same_city,
    };
  }
}
