import { IsEnum } from 'class-validator';
import { TeamMemberRole } from 'generated/prisma/browser';

export class UpdateRoleDto {
  @IsEnum(TeamMemberRole)
  role: TeamMemberRole;
}
