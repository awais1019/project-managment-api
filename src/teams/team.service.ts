import { EmailService } from '@common/email/email.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import { addHours } from 'date-fns';
import { InvitationStatus, TeamMemberRole } from 'generated/prisma/enums';
import { AcceptInviteDto } from 'src/dto/accept-invite.dto';
import { CreateTeamDto } from 'src/dto/create-team.dto';
import { SendInviteDto } from 'src/dto/send-invite-dto';
import { UpdateRoleDto } from 'src/dto/update-role-dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TeamService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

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

  async sendInvite(sendInviteDto: SendInviteDto) {
    //check if requestor is owner of the team
    const isNotOwner = await this.prismaService.teamMember.findFirst({
      where: {
        teamId: sendInviteDto.teamId,
        userId: sendInviteDto.invitorId,
      },
    });
    if (!isNotOwner) {
      throw new NotFoundException('Invitor is not a found in the team');
    }
    if (isNotOwner.role !== TeamMemberRole.OWNER) {
      throw new BadRequestException('Only team owners can invite members to the team');
    }
    const token = randomBytes(32).toString('hex');
    //create invite record

    await this.prismaService.teamInvitation.create({
      data: {
        teamId: sendInviteDto.teamId,
        email: sendInviteDto.email,
        token: token,
        expiresAt: addHours(new Date(), 24),
      },
    });
    const inviteLink = `${this.configService.get('API_URL')}/team/accept-invite?token=${token}&userId=${sendInviteDto.userId}&role=${sendInviteDto.role}`;
    await this.emailService.sendInvite(sendInviteDto.email, sendInviteDto.teamName, inviteLink);
    return { message: 'Invitation sent successfully' };
  }

  async acceptInvite(acceptInviteDto: AcceptInviteDto) {
    const validInvite = await this.prismaService.teamInvitation.findUniqueOrThrow({
      where: { token: acceptInviteDto.token },
    });

    if (validInvite.status !== InvitationStatus.PENDING) {
      throw new BadRequestException('Invalid or expired invite token');
    }

    if (validInvite.expiresAt < new Date()) {
      throw new BadRequestException('Invite token has expired');
    }

    const alreadyMember = await this.prismaService.teamMember.findFirst({
      where: {
        teamId: validInvite.teamId,
        userId: acceptInviteDto.userId,
      },
    });

    if (alreadyMember) {
      throw new BadRequestException('User already a member');
    }

    const teamMember = await this.prismaService.teamMember.create({
      data: {
        teamId: validInvite.teamId,
        userId: acceptInviteDto.userId,
        role: acceptInviteDto.role ?? TeamMemberRole.MEMBER,
      },
    });

    await this.prismaService.teamInvitation.update({
      where: { token: acceptInviteDto.token },
      data: { status: InvitationStatus.ACCEPTED },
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
