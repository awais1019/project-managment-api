import { SetMetadata } from '@nestjs/common';
import { Role } from 'generated/prisma/enums';

export const ROLES_KEY = 'Roles_Key';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
