import { Body, Controller, Get, Headers, NotFoundException, Param, Post } from '@nestjs/common';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ProductType } from '@prisma/client';
import { OrdersService } from './orders.service';

class CreateOrderDto {
  @IsEnum(ProductType)
  productType!: ProductType;

  @IsString()
  receiverPhone!: string;

  @IsString()
  receiverAddress!: string;

  @IsOptional()
  @IsString()
  receiverName?: string;

  @IsOptional()
  @IsBoolean()
  preferPickup?: boolean;
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Headers('x-user-id') userId: string, @Body() dto: CreateOrderDto) {
    return this.orders.create(userId, dto);
  }

  @Get()
  list(@Headers('x-user-id') userId: string) {
    return this.orders.listByUser(userId);
  }

  @Get(':id')
  one(@Headers('x-user-id') userId: string, @Param('id') id: string) {
    return this.orders.getOne(id, userId);
  }

  @Post(':id/pay/mock')
  async mockPay(@Headers('x-user-id') userId: string, @Param('id') id: string) {
    const o = await this.orders.getOne(id, userId);
    if (!o) throw new NotFoundException('订单不存在');
    return this.orders.mockPay(id);
  }

  @Post(':id/receive')
  receive(@Headers('x-user-id') userId: string, @Param('id') id: string) {
    return this.orders.confirmReceive(id, userId);
  }
}
