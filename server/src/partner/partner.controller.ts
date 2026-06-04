import { Body, Controller, Headers, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { PartnerService } from './partner.service';

class ApplyDto {
  @IsOptional()
  @IsString()
  wecomScreenshot?: string;
}

class CommunityDto {
  @IsString()
  name!: string;
}

@Controller('partner')
export class PartnerController {
  constructor(private readonly partner: PartnerService) {}

  @Post('apply')
  apply(@Headers('x-user-id') userId: string, @Body() dto: ApplyDto) {
    return this.partner.apply(userId, dto.wecomScreenshot);
  }

  @Post('agreement/sign')
  sign(@Headers('x-user-id') userId: string) {
    return this.partner.signAgreement(userId);
  }

  @Post('community')
  createCommunity(@Headers('x-user-id') userId: string, @Body() dto: CommunityDto) {
    return this.partner.createCommunity(userId, dto.name);
  }
}
