import { Body, Controller, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { TeamService } from './team.service';
import { JwtAuthGuard } from 'src/auth/jwtAuthGuard';
import { RolesGuard } from 'src/auth/rolesGuard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'generated/prisma/enums';
import { CreateTeamDto } from 'src/dto/create-team.dto';
import { InviteMemberDto } from 'src/dto/invite-member-dto';
import { UpdateRoleDto } from 'src/dto/update-role-dto';

@Controller('team')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @Roles(Role.ADMIN)
  createTeam(@Body() createTeamDto: CreateTeamDto, @Request() req: { user: { id: string } }) {
    return this.teamService.createTeam(createTeamDto, req.user.id);
  }

  @Patch('invite')
  @Roles(Role.ADMIN)
  inviteMember(@Body() inviteMemberDto: InviteMemberDto, @Request() req: { user: { id: string } }) {
    const dto = { ...inviteMemberDto, invitorId: req.user.id };
    return this.teamService.inviteMember(dto);
  }

  @Patch(':teamId/member/:memberId/role')
  @Roles(Role.ADMIN)
  updateMemberRole(
    @Body() updateRoleDto: UpdateRoleDto,
    @Param() params: { teamId: string; memberId: string },
    @Request() req: { user: { id: string } },
  ) {
    return this.teamService.updateMemberRole(
      updateRoleDto,
      params.teamId,
      params.memberId,
      req.user.id,
    );
  }
}
