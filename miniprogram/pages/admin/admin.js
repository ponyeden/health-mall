const { apiBase } = require('../../config');

Page({
  data: { password: '', orders: [] },
  onInput(e) {
    this.setData({ password: e.detail.value });
  },
  loadOrders() {
    wx.request({
      url: `${apiBase}/admin/orders`,
      header: { 'x-admin-password': this.data.password },
      success: (res) => this.setData({ orders: res.data || [] }),
    });
  },
  ship(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '快递单号',
      editable: true,
      success: (r) => {
        if (!r.confirm) return;
        wx.request({
          url: `${apiBase}/admin/orders/${id}/ship`,
          method: 'POST',
          header: { 'x-admin-password': this.data.password },
          data: { expressNo: r.content || 'SF000' },
          success: () => this.loadOrders(),
        });
      },
    });
  },
});
