import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TeamMemberRole } from 'generated/prisma/enums';

export class AcceptInviteDto {
  @IsNotEmpty()
  @IsString()
  token: string;

  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsOptional()
  @IsEnum(TeamMemberRole)
  role: TeamMemberRole = TeamMemberRole.MEMBER;
}
