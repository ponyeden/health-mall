/** @typedef {'milk' | 'ig'} ProductType */

/** @type {Record<ProductType, { price: number; cost: number; title: string }>} */
const PRODUCTS = {
  milk: { price: 398, cost: 120, title: '羊奶粉' },
  ig: { price: 598, cost: 150, title: '免疫球蛋白' },
};

/** 首轮阶梯礼金（元） */
const ROUND1_REWARDS = {
  milk: [39.8, 79.6, 278.6],
  ig: [179.4, 418.6],
};

/** 续期固定直销提成（元） */
const FIXED_REWARDS = { milk: 100, ig: 150 };

module.exports = { PRODUCTS, ROUND1_REWARDS, FIXED_REWARDS };
