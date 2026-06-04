import { Module, forwardRef } from '@nestjs/common';
import { CommissionService } from './commission.service';
import { CommissionController } from './commission.controller';
import { RiskService } from '../risk/risk.service';

@Module({
  providers: [CommissionService, RiskService],
  controllers: [CommissionController],
  exports: [CommissionService],
})
export class CommissionModule {}
