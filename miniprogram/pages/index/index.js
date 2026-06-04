const { request } = require('../../utils/request');

Page({
  data: { products: [] },
  onShow() {
    request('/products').then((products) => this.setData({ products }));
  },
  goProduct(e) {
    wx.navigateTo({ url: `/pages/product/product?type=${e.currentTarget.dataset.type}` });
  },
  goOfficer() {
    wx.navigateTo({ url: '/pages/officer/officer' });
  },
  goOrders() {
    wx.navigateTo({ url: '/pages/orders/orders' });
  },
});
