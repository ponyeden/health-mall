const { request } = require('../../utils/request');

Page({
  data: { product: null },
  onLoad(q) {
    request('/products').then((list) => {
      const product = list.find((p) => p.type === q.type);
      this.setData({ product });
    });
  },
  buy() {
    wx.navigateTo({
      url: `/pages/checkout/checkout?type=${this.data.product.type}`,
    });
  },
  onShareAppMessage() {
    const code = getApp().globalData.shareCode;
    return {
      title: '品牌健康体验官邀请您',
      path: `/pages/index/index?scene=${code}`,
    };
  },
});
