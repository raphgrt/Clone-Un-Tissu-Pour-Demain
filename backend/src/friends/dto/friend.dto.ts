import { IsInt, IsString, IsOptional, IsEnum, MaxLength } from 'class-validator';
import { FriendRequestStatus } from '../../../generated/prisma';

export class SendFriendRequestDto {
  @IsInt({ message: 'L\'ID du destinataire doit être un entier' })
  receiverId: number;

  @IsOptional()
  @IsString({ message: 'Le message doit être une chaîne de caractères' })
  @MaxLength(200, { message: 'Le message ne peut pas dépasser 200 caractères' })
  message?: string;
}

export class UpdateFriendRequestDto {
  @IsEnum(FriendRequestStatus, { 
    message: 'Le statut doit être PENDING, ACCEPTED, DECLINED ou BLOCKED' 
  })
  status: FriendRequestStatus;
}

export class GetFriendRequestsDto {
  @IsOptional()
  @IsEnum(FriendRequestStatus, { 
    message: 'Le statut doit être PENDING, ACCEPTED, DECLINED ou BLOCKED' 
  })
  status?: FriendRequestStatus;
}