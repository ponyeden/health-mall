import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { IsString } from 'class-validator';
import { UsersService } from './users.service';

class PhoneDto {
  @IsString()
  phone!: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@Headers('x-user-id') userId: string) {
    return this.users.getProfile(userId);
  }

  @Post('phone')
  bindPhone(@Headers('x-user-id') userId: string, @Body() dto: PhoneDto) {
    return this.users.bindPhone(userId, dto.phone);
  }
}
