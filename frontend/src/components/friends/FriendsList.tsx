import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, MessageCircle, UserMinus, Users, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Friend {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  bio?: string;
  isOnline?: boolean;
}

interface FriendsListProps {
  friends: Friend[];
  loading: boolean;
  onRemoveFriend: (friendId: number) => void;
}

export function FriendsList({ friends, loading, onRemoveFriend }: FriendsListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Chargement...</span>
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">Aucun ami pour le moment</p>
        <p className="text-sm mt-2">
          Utilisez l'onglet "Rechercher" pour trouver et ajouter des amis
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {friends.map((friend) => (
        <Card key={friend.id} className="relative">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar>
                    <AvatarImage src={friend.avatar} alt={friend.firstName} />
                    <AvatarFallback>
                      {friend.firstName[0]}{friend.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  {friend.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {friend.firstName} {friend.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    @{friend.username}
                  </p>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Envoyer un message
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onRemoveFriend(friend.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <UserMinus className="h-4 w-4 mr-2" />
                    Retirer des amis
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {friend.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {friend.bio}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {friend.isOnline ? (
                  <Badge variant="secondary" className="text-xs">
                    En ligne
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs">
                    Hors ligne
                  </Badge>
                )}
              </div>
              <Button size="sm" variant="outline">
                <MessageCircle className="h-3 w-3 mr-1" />
                Message
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}