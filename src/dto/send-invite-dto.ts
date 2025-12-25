import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TeamMemberRole } from 'generated/prisma/browser';

export class SendInviteDto {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsString()
  teamId: string;

  @IsNotEmpty()
  @IsString()
  teamName: string;

  @IsNotEmpty()
  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  invitorId?: string;

  @IsOptional()
  @IsEnum(TeamMemberRole)
  role: TeamMemberRole = TeamMemberRole.MEMBER;
}
