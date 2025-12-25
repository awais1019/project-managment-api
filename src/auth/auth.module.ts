import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwtStrategy';
import { LocalStrategy } from './localStrategy';
import { MailerModule } from '@nestjs-modules/mailer';
import { createTestAccount } from 'nodemailer';
import { CommonModule } from '@common/common.module';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  imports: [
    PrismaModule,
    CommonModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'defaultSecretKey',
      signOptions: { expiresIn: '1h' },
    }),
    MailerModule.forRootAsync({
      useFactory: async () => {
        const testAccount = await createTestAccount();

        return {
          transport: {
            host: process.env.MAIL_HOST,
            port: parseInt(process.env.MAIL_PORT || '587', 10),
            secure: false,
            pool: true,
            auth: {
              user: testAccount.user,
              pass: testAccount.pass,
            },
          },
          defaults: {
            from: '"No Reply" <noreply@example.com>',
          },
        };
      },
    }),
  ],
})
export class AuthModule {}
