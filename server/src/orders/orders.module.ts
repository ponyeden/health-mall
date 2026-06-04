import { Module, forwardRef } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { CommissionModule } from '../commission/commission.module';
import { UsersModule } from '../users/users.module';
import { RegionModule } from '../region/region.module';

@Module({
  imports: [forwardRef(() => CommissionModule), UsersModule, RegionModule],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
