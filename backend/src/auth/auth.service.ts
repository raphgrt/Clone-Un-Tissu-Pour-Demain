import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../../generated/prisma';

interface UserWithRoles extends Omit<User, 'password'> {
  userRoles?: Array<{
    role: {
      id: number;
      name: string;
      color?: string | null;
    };
  }>;
}

import { LoginDto } from './dto/auth.dto';

export interface JwtPayload {
  sub: number;
  email: string;
  username: string;
  baseRole: string;
  roles: Array<{
    id: number;
    name: string;
    color?: string;
  }>;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<UserWithRoles> {
    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Compte désactivé');
    }

    const isPasswordValid = await this.usersService.validatePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    const { password: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    const userRoles = user.userRoles?.map(ur => ({
      id: ur.role.id,
      name: ur.role.name,
      color: ur.role.color || undefined,
    })) || [];

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      baseRole: user.baseRole,
      roles: userRoles,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        baseRole: user.baseRole,
        roles: userRoles,
        isActive: user.isActive,
        joinedAt: user.joinedAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async register(createUserDto: any) {
    const user = await this.usersService.create(createUserDto) as any;

    const userRoles = user.userRoles?.map(ur => ({
      id: ur.role.id,
      name: ur.role.name,
      color: ur.role.color || undefined,
    })) || [];

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      baseRole: user.baseRole,
      roles: userRoles,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }
}
