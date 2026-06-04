import { PrismaClient, ProductType } from '@prisma/client';
const DEFAULT_REGION_CODE = '131022';
const prisma = new PrismaClient();

async function main() {
  const store = await prisma.storeProvider.upsert({
    where: { regionCode: DEFAULT_REGION_CODE },
    create: {
      regionCode: DEFAULT_REGION_CODE,
      regionName: '河北省廊坊市固安县',
      name: '固安县孝当先门店',
      address: '固安县',
      microStock: 30,
      stockAlert: 5,
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { openid: 'store_operator_guan' },
    create: {
      openid: 'store_operator_guan',
      shareCode: 'guanstore',
      lockedStoreId: store.id,
      nickname: '固安门店',
      role: 'consumer',
    },
    update: { lockedStoreId: store.id },
  });

  await prisma.product.upsert({
    where: { type: ProductType.milk },
    create: {
      type: ProductType.milk,
      title: '子恩羊奶粉',
      price: 398,
      cost: 120,
      description: '品牌健康体验官专享',
    },
    update: {},
  });

  await prisma.product.upsert({
    where: { type: ProductType.ig },
    create: {
      type: ProductType.ig,
      title: '免疫球蛋白',
      price: 598,
      cost: 150,
      description: '品牌健康体验官专享',
    },
    update: {},
  });

  console.log('Seed: 固安门店 + 商品 OK');
}

main().finally(() => prisma.$disconnect());
