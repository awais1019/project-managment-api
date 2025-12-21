import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { TeamMemberRole } from 'generated/prisma/enums';
import { CreateTeamDto } from 'src/dto/create-team.dto';
import { InviteMemberDto } from 'src/dto/invite-member-dto';
import { UpdateRoleDto } from 'src/dto/update-role-dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TeamService {
  constructor(private prismaService: PrismaService) {}

  async createTeam(createTeamDto: CreateTeamDto, ownerId: string) {
    const team = await this.prismaService.team.create({
      data: {
        name: createTeamDto.name,
        ownerId: ownerId,
        members: {
          create: {
            userId: ownerId,
            role: TeamMemberRole.OWNER,
          },
        },
      },
      include: { members: true },
    });
    return team;
  }

  async inviteMember(inviteMemberDto: InviteMemberDto) {
    //check if requestor is part of team
    const partOfTeam = await this.prismaService.teamMember.findFirst({
      where: {
        teamId: inviteMemberDto.teamId,
        userId: inviteMemberDto.invitorId,
      },
    });
    if (!partOfTeam || partOfTeam.role != TeamMemberRole.OWNER) {
      throw new NotFoundException('Only team owners can invite members to the team');
    }
    //check if user is already member
    const alreadyMember = await this.prismaService.teamMember.findFirst({
      where: { teamId: inviteMemberDto.teamId, userId: inviteMemberDto.userId },
    });
    if (alreadyMember) {
      if (alreadyMember) throw new ConflictException('User already a member');
    }
    const teamMember = await this.prismaService.teamMember.create({
      data: {
        teamId: inviteMemberDto.teamId,
        userId: inviteMemberDto.userId,
        role: inviteMemberDto.role || TeamMemberRole.MEMBER,
      },
    });
    return teamMember;
  }
  async updateMemberRole(
    updateMemberDto: UpdateRoleDto,
    teamId: string,
    memberId: string,
    requestorId: string,
  ) {
    //check requestor is owner of the team
    const requestorMember = await this.prismaService.teamMember.findFirst({
      where: { teamId: teamId, userId: requestorId },
    });
    if (!requestorMember || requestorMember.role !== TeamMemberRole.OWNER) {
      throw new NotFoundException('Only team owners can update member roles');
    }
    //check given role is belongs to enum
    if (!Object.values(TeamMemberRole).includes(updateMemberDto.role)) {
      throw new NotFoundException('Given role is not valid');
    }
    //check if member exists
    const member = await this.prismaService.teamMember.findUnique({
      where: { id: memberId },
    });
    if (!member || member.teamId !== teamId) {
      throw new NotFoundException('Team member not found');
    }
    const updatedMember = await this.prismaService.teamMember.update({
      where: { id: memberId, teamId: teamId },
      data: { role: updateMemberDto.role },
    });
    return updatedMember;
  }
}
