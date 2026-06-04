const { apiBase, defaultShareCode } = require('../config');

function ensureLogin() {
  const cached = wx.getStorageSync('userId');
  if (cached) {
    getApp().globalData.userId = cached;
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        wx.request({
          url: `${apiBase}/auth/login`,
          method: 'POST',
          data: {
            code: res.code || 'dev',
            inviterShareCode: getApp().globalData.inviterShareCode || defaultShareCode,
          },
          success(r) {
            if (r.data && r.data.userId) {
              getApp().globalData.userId = r.data.userId;
              getApp().globalData.shareCode = r.data.shareCode;
              wx.setStorageSync('userId', r.data.userId);
              resolve(r.data.userId);
            } else reject(new Error('登录失败'));
          },
          fail: reject,
        });
      },
      fail: reject,
    });
  });
}

module.exports = { ensureLogin };
