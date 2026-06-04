import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CommissionModule } from './commission/commission.module';
import { AdminModule } from './admin/admin.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { RegionModule } from './region/region.module';
import { PartnerModule } from './partner/partner.module';
import { BenefitsModule } from './benefits/benefits.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    HealthModule,
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    RegionModule,
    OrdersModule,
    CommissionModule,
    AdminModule,
    SchedulerModule,
    PartnerModule,
    BenefitsModule,
  ],
})
export class AppModule {}
