import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  Request,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { FriendsService } from './friends.service';
import { SendFriendRequestDto, UpdateFriendRequestDto, GetFriendRequestsDto } from './dto/friend.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FriendRequestStatus } from '../../generated/prisma';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Post('request')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  sendFriendRequest(@Request() req, @Body() dto: SendFriendRequestDto) {
    return this.friendsService.sendFriendRequest(req.user.id, dto);
  }

  @Patch('request/:id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  respondToFriendRequest(
    @Param('id', ParseIntPipe) requestId: number,
    @Request() req,
    @Body() dto: UpdateFriendRequestDto
  ) {
    return this.friendsService.respondToFriendRequest(requestId, req.user.id, dto);
  }

  @Get('requests/received')
  getReceivedFriendRequests(
    @Request() req,
    @Query('status') status?: FriendRequestStatus
  ) {
    return this.friendsService.getReceivedFriendRequests(req.user.id, status);
  }

  @Get('requests/sent')
  getSentFriendRequests(
    @Request() req,
    @Query('status') status?: FriendRequestStatus
  ) {
    return this.friendsService.getSentFriendRequests(req.user.id, status);
  }

  @Get()
  getFriends(@Request() req) {
    return this.friendsService.getFriends(req.user.id);
  }

  @Delete(':friendId')
  removeFriend(
    @Request() req,
    @Param('friendId', ParseIntPipe) friendId: number
  ) {
    return this.friendsService.removeFriend(req.user.id, friendId);
  }

  @Get('check/:userId')
  async checkFriendship(
    @Request() req,
    @Param('userId', ParseIntPipe) userId: number
  ) {
    const areFriends = await this.friendsService.areFriends(req.user.id, userId);
    return { areFriends };
  }
}