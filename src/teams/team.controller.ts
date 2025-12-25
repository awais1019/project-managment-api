import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { JwtAuthGuard } from 'src/auth/jwtAuthGuard';
import { RolesGuard } from 'src/auth/rolesGuard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'generated/prisma/enums';
import { CreateTeamDto } from 'src/dto/create-team.dto';
import { SendInviteDto } from 'src/dto/send-invite-dto';
import { UpdateRoleDto } from 'src/dto/update-role-dto';
import { Public } from 'src/decorators/public.decorator';
import { AcceptInviteDto } from 'src/dto/accept-invite.dto';

@Controller('team')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @Roles(Role.ADMIN)
  createTeam(@Body() createTeamDto: CreateTeamDto, @Request() req: { user: { id: string } }) {
    return this.teamService.createTeam(createTeamDto, req.user.id);
  }

  @Post('send-invite')
  @Roles(Role.ADMIN)
  sendInvite(@Body() inviteMemberDto: SendInviteDto, @Request() req: { user: { id: string } }) {
    const dto: SendInviteDto = { ...inviteMemberDto, invitorId: req.user.id };
    return this.teamService.sendInvite(dto);
  }

  @Get('accept-invite')
  @Public()
  acceptInvite(@Query() acceptInviteDto: AcceptInviteDto) {
    return this.teamService.acceptInvite(acceptInviteDto);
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
