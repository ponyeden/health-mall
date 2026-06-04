import { ProductType } from '@prisma/client';

export const ROUND1_REWARDS: Record<ProductType, number[]> = {
  milk: [39.8, 79.6, 278.6],
  ig: [179.4, 418.6],
};

export const FIXED_REWARDS: Record<ProductType, number> = {
  milk: 100,
  ig: 150,
};

export function round1TargetCount(type: ProductType): number {
  return type === ProductType.milk ? 3 : 2;
}
