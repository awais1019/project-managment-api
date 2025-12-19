import { Body, Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './jwtAuthGuard';
import { LocalAuthGuard } from './localAuthGuard';
import { AuthUser } from './types/authUser.type';
import { Roles } from 'src/decorators/role.decorator';
import { RolesGuard } from './rolesGuard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }
  @Post('login')
  @UseGuards(LocalAuthGuard)
  async login(@Request() req: { user: AuthUser }) {
    return this.authService.login(req.user);
  }
  @Get()
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  getProfile() {
    return 'app is running and i am a protected route for admin only';
  }
  @Post('refresh-token')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshTokenandGenerate(refreshToken);
  }
}
