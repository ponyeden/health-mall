import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { CommissionService } from '../commission/commission.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private readonly commission: CommissionService) {}

  /** 每天 2:00 解冻满 T+7 的佣金 */
  @Cron('0 2 * * *')
  async handleUnfreeze() {
    const result = await this.commission.unfreezeEligible();
    this.logger.log(`Unfrozen commissions: ${result.count}`);
  }
}
