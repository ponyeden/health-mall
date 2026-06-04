import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly users: UsersService,
  ) {}

  async loginWithCode(code: string, inviterShareCode?: string) {
    const mock = this.config.get('MOCK_WX_LOGIN') === 'true';
    let openid: string;
    if (mock) {
      openid = `mock_${code || 'default'}`;
    } else {
      const appId = this.config.get('WX_APPID');
      const secret = this.config.get('WX_SECRET');
      if (!appId || !secret) throw new Error('请配置 WX_APPID / WX_SECRET 或开启 MOCK_WX_LOGIN');
      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;
      const res = await fetch(url);
      const data = (await res.json()) as { openid?: string; errcode?: number; errmsg?: string };
      if (!data.openid) throw new Error(data.errmsg || '微信登录失败');
      openid = data.openid;
    }
    return this.users.findOrCreateByOpenid(openid, inviterShareCode);
  }
}
