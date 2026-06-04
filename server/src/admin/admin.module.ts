import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { OrdersModule } from '../orders/orders.module';
import { PartnerModule } from '../partner/partner.module';

@Module({
  imports: [OrdersModule, PartnerModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
