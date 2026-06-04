const { request } = require('../../utils/request');

Page({
  data: {
    productType: 'milk',
    receiverPhone: '',
    receiverAddress: '',
    receiverName: '',
    preferPickup: false,
  },
  onLoad(q) {
    this.setData({ productType: q.type || 'milk' });
  },
  onInput(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
  },
  togglePickup(e) {
    this.setData({ preferPickup: e.detail.value });
  },
  submit() {
    const { productType, receiverPhone, receiverAddress, receiverName, preferPickup } = this.data;
    if (!receiverPhone || !receiverAddress) {
      wx.showToast({ title: '请填写地址和手机', icon: 'none' });
      return;
    }
    request('/orders', {
      method: 'POST',
      data: { productType, receiverPhone, receiverAddress, receiverName, preferPickup },
    })
      .then((order) => request(`/orders/${order.id}/pay/mock`, { method: 'POST' }))
      .then(() => {
        wx.showToast({ title: '支付成功' });
        wx.redirectTo({ url: '/pages/orders/orders' });
      })
      .catch((e) => wx.showToast({ title: JSON.stringify(e), icon: 'none' }));
  },
});
