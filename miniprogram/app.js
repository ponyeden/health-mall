const { apiBase, defaultShareCode } = require('./config');

App({
  globalData: {
    userId: '',
    shareCode: '',
    inviterShareCode: defaultShareCode,
  },
  onLaunch(options) {
    if (options.query && options.query.scene) {
      this.globalData.inviterShareCode = options.query.scene;
    }
    const { ensureLogin } = require('./utils/auth');
    ensureLogin().catch(() => {});
  },
});
