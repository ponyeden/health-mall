import { ProductType } from '@prisma/client';

export const COMMUNITY_FEE: Record<ProductType, number> = { milk: 20, ig: 30 };
export const REGION_SUBSIDY: Record<ProductType, number> = { milk: 15, ig: 20 };

/** 固安县行政区划码（示例） */
export const DEFAULT_REGION_CODE = '131022';
export const GUAN_COUNTY_KEYWORDS = ['固安', '廊坊市固安县', '河北省廊坊市固安县'];

export const MONTHLY_TIERS: { minSales: number; percent: number }[] = [
  { minSales: 200000, percent: 0.05 },
  { minSales: 100000, percent: 0.04 },
  { minSales: 50000, percent: 0.03 },
  { minSales: 10000, percent: 0.02 },
];

export function tierPercentForSales(sales: number): number {
  for (const t of MONTHLY_TIERS) {
    if (sales >= t.minSales) return t.percent;
  }
  return 0;
}
