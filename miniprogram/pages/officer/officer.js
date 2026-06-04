const { request } = require('../../utils/request');

Page({
  data: { profile: null, commissions: [] },
  onShow() {
    Promise.all([request('/users/me'), request('/commissions')]).then(([profile, commissions]) => {
      this.setData({ profile, commissions });
    });
  },
  applyPartner() {
    request('/partner/apply', { method: 'POST', data: {} })
      .then(() => wx.showToast({ title: '已提交合伙人申请' }))
      .catch(() => wx.showToast({ title: '申请失败', icon: 'none' }));
  },
  onShareAppMessage() {
    const code = getApp().globalData.shareCode;
    return { title: '邀请您成为健康体验官', path: `/pages/index/index?scene=${code}` };
  },
});
