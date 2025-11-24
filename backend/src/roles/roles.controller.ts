import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  ValidationPipe,
  UsePipes,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto, UpdateRoleDto, AssignRoleDto } from './dto/role.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  create(@Body() createRoleDto: CreateRoleDto, @Request() req) {
    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Seuls les administrateurs et modérateurs peuvent créer des rôles');
    }
    return this.rolesService.create(createRoleDto, req.user.id);
  }

  @Get()
  findAll(@Request() req) {
    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }
    return this.rolesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRoleDto: UpdateRoleDto, @Request() req) {
    if (req.user.baseRole !== 'ADMIN') {
      throw new ForbiddenException('Seuls les administrateurs peuvent modifier des rôles existants');
    }
    return this.rolesService.update(id, updateRoleDto, req.user.id, req.user.baseRole);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.baseRole !== 'ADMIN') {
      throw new ForbiddenException('Seuls les administrateurs peuvent supprimer des rôles');
    }
    return this.rolesService.remove(id, req.user.id, req.user.baseRole);
  }

  @Post('assign')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  assignRole(@Body() assignRoleDto: AssignRoleDto, @Request() req) {
    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Seuls les administrateurs et modérateurs peuvent assigner des rôles');
    }
    return this.rolesService.assignRole(assignRoleDto, req.user.id, req.user.baseRole);
  }

  @Delete('assign/:userId/:roleId')
  removeRole(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
    @Request() req,
  ) {
    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Seuls les administrateurs et modérateurs peuvent retirer des rôles');
    }
    return this.rolesService.removeRole(userId, roleId, req.user.id, req.user.baseRole);
  }

  @Get('user/:userId')
  getUserRoles(@Param('userId', ParseIntPipe) userId: number, @Request() req) {
    if (req.user.id !== userId && req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }
    return this.rolesService.getUserRoles(userId);
  }
}