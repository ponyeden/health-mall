const { request } = require('../../utils/request');

Page({
  data: { order: null },
  onLoad(q) {
    request(`/orders/${q.id}`).then((order) => this.setData({ order }));
  },
  receive() {
    request(`/orders/${this.data.order.id}/receive`, { method: 'POST' }).then(() => {
      wx.showToast({ title: '已确认收货' });
      this.onLoad({ id: this.data.order.id });
    });
  },
  redeemCan() {
    request('/benefits/empty-can/redeem', {
      method: 'POST',
      data: { orderId: this.data.order.id },
    })
      .then(() => wx.showToast({ title: '空罐兑换登记成功' }))
      .catch((e) => wx.showToast({ title: e.message || '兑换失败', icon: 'none' }));
  },
});
