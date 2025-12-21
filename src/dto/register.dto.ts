import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import { Role } from 'generated/prisma/enums';

export class RegisterDto {
  @IsEmail()
  email: string;
  @IsNotEmpty()
  @MinLength(6)
  password: string;
  @IsNotEmpty()
  name: string;

  @IsOptional()
  role?: Role;
}
