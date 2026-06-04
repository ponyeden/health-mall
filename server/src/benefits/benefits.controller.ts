import { Body, Controller, Headers, Post } from '@nestjs/common';
import { IsString } from 'class-validator';
import { BenefitsService } from './benefits.service';

class RedeemDto {
  @IsString()
  orderId!: string;
}

@Controller('benefits')
export class BenefitsController {
  constructor(private readonly benefits: BenefitsService) {}

  @Post('empty-can/redeem')
  redeem(@Headers('x-user-id') userId: string, @Body() dto: RedeemDto) {
    return this.benefits.redeemEmptyCan(userId, dto.orderId);
  }
}
