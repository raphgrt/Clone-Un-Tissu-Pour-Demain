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
  UseInterceptors,
  UploadedFile,
  Request,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FriendsService } from '../friends/friends.service';
import { FileService } from '../common/services/file.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly friendsService: FriendsService
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  create(@Body() createUserDto: CreateUserDto, @Request() req) {

    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Seuls les administrateurs et modérateurs peuvent créer des utilisateurs');
    }

    if (req.user.baseRole === 'MODERATOR' && createUserDto.baseRole && createUserDto.baseRole !== 'MEMBER') {
      throw new ForbiddenException('Les modérateurs ne peuvent créer que des comptes membres');
    }

    if (req.user.baseRole === 'MODERATOR' && !createUserDto.baseRole) {
      createUserDto.baseRole = 'MEMBER';
    }

    return this.usersService.create(createUserDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Request() req) {

    if (req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }
    return this.usersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }

  @Get('profile/:id')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.usersService.getProfile(id, req.user.id, this.friendsService);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {

    if (req.user.id !== id && req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }
    const user = await this.usersService.findOne(id);
    if (!user) {
      throw new NotFoundException(`Utilisateur #${id} non trouvé`);
    }
    return user;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar', FileService.getMulterConfig('avatars')))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFile() avatar: Express.Multer.File,
    @Request() req,
  ) {

    const currentUser = req.user;
    const targetUserId = id;

    if (currentUser.id === targetUserId) {
      return this.usersService.updateProfile(id, updateUserDto, currentUser.id, currentUser.baseRole, avatar);
    }

    if (currentUser.baseRole === 'MEMBER') {
      throw new ForbiddenException('Vous ne pouvez modifier que votre propre profil');
    }

    return this.usersService.updateProfile(id, updateUserDto, currentUser.id, currentUser.baseRole, avatar);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {

    if (req.user.baseRole !== 'ADMIN') {
      throw new ForbiddenException('Seuls les administrateurs peuvent supprimer des utilisateurs');
    }

    if (req.user.id === id) {
      throw new ForbiddenException('Vous ne pouvez pas supprimer votre propre compte');
    }
    return this.usersService.remove(id);
  }

  /**
   * Obtenir toutes les permissions combinées d'un utilisateur
   */
  @Get(':id/permissions')
  @UseGuards(JwtAuthGuard)
  async getUserPermissions(@Param('id', ParseIntPipe) id: number, @Request() req) {

    if (req.user.id !== id && req.user.baseRole !== 'ADMIN' && req.user.baseRole !== 'MODERATOR') {
      throw new ForbiddenException('Accès non autorisé');
    }

    const permissions = await this.usersService.getUserPermissions(id);
    const combinedPermissions = await this.usersService.getUserCombinedPermissions(id);

    return {
      userId: id,
      permissions,
      combinedPermissions,
    };
  }
}
