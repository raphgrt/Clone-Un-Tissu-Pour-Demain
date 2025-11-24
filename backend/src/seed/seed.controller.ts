import { Controller, Post, Delete } from '@nestjs/common';
import { SeedService } from './seed.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Delete('users')
  async clearAllUsers() {
    return this.seedService.clearAllUsers();
  }

  @Post('users')
  async createTestUsers() {
    return this.seedService.createTestUsers();
  }

  @Post('roles')
  async createTestRoles() {
    return this.seedService.createTestRoles();
  }

  @Post('reset')
  async resetDatabase() {
    return this.seedService.resetDatabase();
  }
}