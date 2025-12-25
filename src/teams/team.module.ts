import { Module } from '@nestjs/common';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CommonModule } from '@common/common.module';

@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
