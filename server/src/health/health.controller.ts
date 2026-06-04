import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  root() {
    return {
      service: 'health-mall-api',
      docs: '见项目 docs/START.md',
      endpoints: {
        ping: 'GET /ping',
        health: 'GET /health',
        products: 'GET /products',
        login: 'POST /auth/login',
        orders: 'GET|POST /orders',
      },
    };
  }

  /** 不连数据库，用于确认 Nest 是否正常 */
  @Get('ping')
  ping() {
    return { pong: true, service: 'health-mall-api' };
  }

  @Get('health')
  async health() {
    let db = false;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      db = true;
    } catch {
      db = false;
    }
    return {
      ok: db,
      service: 'health-mall-api',
      database: db ? 'connected' : 'disconnected',
    };
  }
}
