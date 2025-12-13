import { Controller, Get, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }
  @Get()
  getProfile() {
    return 'app is running';
  }
}
