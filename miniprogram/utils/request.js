const { apiBase } = require('../config');
const { ensureLogin } = require('./auth');

function request(path, options = {}) {
  return ensureLogin().then((userId) => doRequest(path, options, userId));
}

function doRequest(path, options, userId) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${apiBase}${path}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'content-type': 'application/json',
        'x-user-id': userId,
        ...(options.header || {}),
      },
      success: (res) => {
        if (res.statusCode >= 400) reject(res.data);
        else resolve(res.data);
      },
      fail: reject,
    });
  });
}

module.exports = { request, ensureLogin };
