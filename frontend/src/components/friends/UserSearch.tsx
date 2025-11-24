import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, UserPlus, Users, Clock } from 'lucide-react';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  bio?: string;
  baseRole?: string;
}

interface Friend {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  bio?: string;
}

interface FriendRequest {
  id: number;
  sender: {
    id: number;
    firstName: string;
    lastName: string;
  };
  receiver: {
    id: number;
    firstName: string;
    lastName: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}

interface UserSearchProps {
  onSendFriendRequest: (userId: number) => void;
  currentUserId?: number;
  existingFriends: Friend[];
  sentRequests: FriendRequest[];
}

export function UserSearch({ 
  onSendFriendRequest, 
  currentUserId, 
  existingFriends,
  sentRequests 
}: UserSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const mockUsers: User[] = [
        {
          id: 2,
          firstName: 'Marie',
          lastName: 'Martin',
          username: 'marie.martin',
          bio: 'Passionnée de couture et d\'artisanat',
          baseRole: 'MEMBER'
        },
        {
          id: 3,
          firstName: 'Pierre',
          lastName: 'Dubois',
          username: 'pierre.dubois',
          bio: 'Bénévole actif depuis 3 ans',
          baseRole: 'MEMBER'
        },
        {
          id: 4,
          firstName: 'Sophie',
          lastName: 'Leroy',
          username: 'sophie.leroy',
          bio: 'Organisatrice d\'événements',
          baseRole: 'MODERATOR'
        }
      ];

      const filteredUsers = mockUsers.filter(user => {
        if (user.id === currentUserId) return false;
        if (existingFriends.some(friend => friend.id === user.id)) return false;
        if (sentRequests.some(req => 
          req.receiver.id === user.id && req.status === 'PENDING'
        )) return false;

        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const query = searchQuery.toLowerCase();
        return fullName.includes(query) || user.username.toLowerCase().includes(query);
      });

      setSearchResults(filteredUsers);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setSearching(false);
    }
  };

  const getUserStatus = (user: User) => {
    if (existingFriends.some(friend => friend.id === user.id)) {
      return 'friend';
    }
    if (sentRequests.some(req => 
      req.receiver.id === user.id && req.status === 'PENDING'
    )) {
      return 'pending';
    }
    return 'none';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom ou nom d'utilisateur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} disabled={searching || !searchQuery.trim()}>
          {searching ? 'Recherche...' : 'Rechercher'}
        </Button>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium">Résultats de recherche</h3>
          <div className="grid gap-3">
            {searchResults.map((user) => {
              const status = getUserStatus(user);

              return (
                <Card key={user.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.avatar} alt={user.firstName} />
                          <AvatarFallback>
                            {user.firstName[0]}{user.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">
                              {user.firstName} {user.lastName}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              @{user.username}
                            </Badge>
                          </div>
                          {user.bio && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {user.bio}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {status === 'friend' && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Ami
                          </Badge>
                        )}
                        {status === 'pending' && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            En attente
                          </Badge>
                        )}
                        {status === 'none' && (
                          <Button
                            size="sm"
                            onClick={() => onSendFriendRequest(user.id)}
                            className="flex items-center gap-1"
                          >
                            <UserPlus className="h-3 w-3" />
                            Ajouter
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {searchQuery && searchResults.length === 0 && !searching && (
        <div className="text-center py-8 text-muted-foreground">
          <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Aucun utilisateur trouvé pour "{searchQuery}"</p>
          <p className="text-sm mt-2">
            Essayez avec un nom complet ou un nom d'utilisateur différent
          </p>
        </div>
      )}

      {!searchQuery && (
        <div className="text-center py-8 text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Commencez à taper pour rechercher des membres</p>
          <p className="text-sm mt-2">
            Vous pouvez rechercher par nom ou nom d'utilisateur
          </p>
        </div>
      )}
    </div>
  );
}