const { request } = require('../../utils/request');

Page({
  data: { orders: [] },
  onShow() {
    request('/orders').then((orders) => this.setData({ orders }));
  },
  detail(e) {
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${e.currentTarget.dataset.id}` });
  },
});
