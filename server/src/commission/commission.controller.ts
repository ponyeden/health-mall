import { Controller, Get, Headers } from '@nestjs/common';
import { CommissionService } from './commission.service';

@Controller('commissions')
export class CommissionController {
  constructor(private readonly commission: CommissionService) {}

  @Get()
  list(@Headers('x-user-id') userId: string) {
    return this.commission.listByUser(userId);
  }
}
