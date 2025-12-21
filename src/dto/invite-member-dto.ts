import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TeamMemberRole } from 'generated/prisma/browser';

export class InviteMemberDto {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsString()
  teamId: string;

  @IsOptional()
  @IsString()
  invitorId?: string;

  @IsOptional()
  @IsEnum(TeamMemberRole)
  role: TeamMemberRole = TeamMemberRole.MEMBER;
}
