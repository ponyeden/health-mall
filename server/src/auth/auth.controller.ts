import { Body, Controller, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { AuthService } from './auth.service';

class LoginDto {
  @IsString()
  code!: string;

  @IsOptional()
  @IsString()
  inviterShareCode?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.auth.loginWithCode(dto.code, dto.inviterShareCode);
    return { user, userId: user.id, shareCode: user.shareCode };
  }
}
