import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const pwd = req.headers['x-admin-password'];
    const expected = this.config.get('ADMIN_PASSWORD') || 'change-me';
    if (pwd !== expected) throw new UnauthorizedException('管理密码错误');
    return true;
  }
}
