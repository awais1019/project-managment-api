import { Injectable, UnauthorizedException } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from '../dto/register.dto';
import * as bcrypt from 'bcrypt';
import { User } from 'generated/prisma/client';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '../types/jwtPayload.type';
import { AuthUser } from '../types/authUser.type';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerdto: RegisterDto): Promise<Omit<User, 'password'>> {
    const { email, password: plainPassword, name, role } = registerdto;
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new Error('User already exists');
    }
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const newUser = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = newUser;
    return result;
  }

  async login(user: AuthUser) {
    return this.generateJwtToken(user);
  }
  async validateUser(email: string, plainPassword: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isPasswordValid = await bcrypt.compare(plainPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }
  async generateJwtToken(user: AuthUser) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET || 'defaultSecretKey',
      expiresIn: '1h',
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.REFRESH_TOKEN_SECRET || 'defaultRefreshSecretKey',
      expiresIn: '7d',
    });
    return { accessToken, refreshToken };
  }

  async refreshTokenandGenerate(refreshToken: string) {
    try {
      const payload = await this.verifyToken(refreshToken);
      const user = await this.findUserById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      return this.generateJwtToken(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: process.env.REFRESH_TOKEN_SECRET || 'defaultRefreshSecretKey',
      });
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async findUserById(userId: User['id']): Promise<Omit<User, 'password'> | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }
}
