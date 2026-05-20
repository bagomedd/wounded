import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { AuthService } from './auth.service';
import { Tokens } from './dto/tokens.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<Tokens> {
    const tokens = await this.authService.register(dto);
    return tokens;
  }
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto): Promise<Tokens> {
    const tokens = await this.authService.login(dto);
    return tokens;
  }
  @Get('refresh')
  refresh(@Headers('Authorization') authHeader: string): Tokens {
    const tokens = this.authService.refresh(authHeader);
    return tokens;
  }
}
