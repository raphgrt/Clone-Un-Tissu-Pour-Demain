import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X, Clock, UserPlus, Loader2 } from 'lucide-react';

interface FriendRequest {
  id: number;
  sender: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    avatar?: string;
  };
  receiver: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    avatar?: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
}

interface FriendRequestsProps {
  requests: FriendRequest[];
  loading: boolean;
  onRespond: (requestId: number, status: 'ACCEPTED' | 'DECLINED') => void;
  type: 'received' | 'sent';
}

export function FriendRequests({ requests, loading, onRespond, type }: FriendRequestsProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Chargement...</span>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">
          {type === 'received' ? 'Aucune demande reçue' : 'Aucune demande envoyée'}
        </p>
        <p className="text-sm mt-2">
          {type === 'received' 
            ? 'Les nouvelles demandes d\'amis apparaîtront ici'
            : 'Vos demandes d\'amis envoyées apparaîtront ici'
          }
        </p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Il y a moins d\'une heure';
    if (diffInHours < 24) return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;

    return date.toLocaleDateString('fr-FR');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            En attente
          </Badge>
        );
      case 'ACCEPTED':
        return (
          <Badge variant="secondary" className="flex items-center gap-1 bg-green-50 text-green-700">
            <Check className="h-3 w-3" />
            Acceptée
          </Badge>
        );
      case 'DECLINED':
        return (
          <Badge variant="outline" className="flex items-center gap-1 text-red-600">
            <X className="h-3 w-3" />
            Refusée
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {requests.map((request) => {
        const person = type === 'received' ? request.sender : request.receiver;
        const isPending = request.status === 'PENDING';
        
        return (
          <Card key={request.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={person.avatar} alt={person.firstName} />
                    <AvatarFallback>
                      {person.firstName[0]}{person.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        {person.firstName} {person.lastName}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        @{person.username}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {type === 'received' 
                        ? 'Vous a envoyé une demande d\'ami'
                        : 'Demande envoyée'
                      } • {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusBadge(request.status)}
                  
                  {type === 'received' && isPending && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onRespond(request.id, 'DECLINED')}
                        className="flex items-center gap-1"
                      >
                        <X className="h-3 w-3" />
                        Refuser
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onRespond(request.id, 'ACCEPTED')}
                        className="flex items-center gap-1"
                      >
                        <Check className="h-3 w-3" />
                        Accepter
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}