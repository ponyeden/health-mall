import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

class ShipDto {
  @IsString()
  expressNo!: string;
}

class PickupDto {
  @IsString()
  pickupCode!: string;

  @IsString()
  providerId!: string;
}

class MarkPaidDto {
  @IsString()
  commissionId!: string;
}

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('orders')
  orders() {
    return this.admin.listOrders();
  }

  @Post('orders/:id/ship')
  ship(@Param('id') id: string, @Body() dto: ShipDto) {
    return this.admin.ship(id, dto.expressNo);
  }

  @Post('fulfillment/verify-pickup')
  verifyPickup(@Body() dto: PickupDto) {
    return this.admin.verifyPickup(dto.pickupCode, dto.providerId);
  }

  @Get('commissions')
  commissions() {
    return this.admin.listCommissions();
  }

  @Post('commissions/mark-paid')
  markPaid(@Body() dto: MarkPaidDto) {
    return this.admin.markCommissionPaid(dto.commissionId);
  }

  @Get('store')
  store() {
    return this.admin.getStore();
  }

  @Post('store/restock')
  restock() {
    return this.admin.restock();
  }

  @Post('partner/:userId/approve')
  approvePartner(@Param('userId') userId: string) {
    return this.admin.approvePartner(userId);
  }
}
