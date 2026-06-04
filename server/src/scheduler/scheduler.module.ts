import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { CommissionModule } from '../commission/commission.module';

@Module({
  imports: [CommissionModule],
  providers: [SchedulerService],
})
export class SchedulerModule {}
