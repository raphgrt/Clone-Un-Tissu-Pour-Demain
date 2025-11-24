'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/DashboardLayout';
import { UserSearch } from '@/components/friends/UserSearch';
import { FriendsList } from '@/components/friends/FriendsList';
import { FriendRequests } from '@/components/friends/FriendRequests';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Users, UserPlus, Clock, Search } from 'lucide-react';

interface Friend {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  bio?: string;
  isOnline?: boolean;
}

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

const useToast = () => ({
  toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? ': ' + description : ''}`);
  }
});

export default function FriendsPage() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('friends');

  useEffect(() => {
    if (user && token) {
      loadFriendsData();
    }
  }, [user, token]);

  const loadFriendsData = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const friendsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const requestsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (friendsResponse.ok) {
        const friendsData = await friendsResponse.json();
        setFriends(friendsData);
      }

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setSentRequests(requestsData.sent || []);
        setReceivedRequests(requestsData.received || []);
      }
    } catch (error) {
      console.error('Error loading friends data:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les données d'amis",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendFriendRequest = async (userId: number) => {
    if (!token) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ receiverId: userId }),
      });

      if (response.ok) {
        toast({
          title: "Demande envoyée",
          description: "Votre demande d'ami a été envoyée",
        });
        loadFriendsData();
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de l\'envoi de la demande');
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'envoi de la demande",
        variant: "destructive",
      });
    }
  };

  const handleRespondToRequest = async (requestId: number, status: 'ACCEPTED' | 'DECLINED') => {
    if (!token) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends/request/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        toast({
          title: status === 'ACCEPTED' ? "Demande acceptée" : "Demande refusée",
          description: status === 'ACCEPTED'
            ? "Cette personne fait maintenant partie de vos amis"
            : "La demande d'ami a été refusée",
        });
        loadFriendsData();
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la réponse à la demande');
      }
    } catch (error) {
      console.error('Error responding to friend request:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la réponse à la demande",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFriend = async (friendId: number) => {
    if (!token) return;
    if (!confirm('Êtes-vous sûr de vouloir retirer cette personne de vos amis ?')) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends/${friendId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast({
          title: "Ami supprimé",
          description: "Cette personne a été retirée de votre liste d'amis",
        });
        loadFriendsData();
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Error removing friend:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la suppression de l'ami",
        variant: "destructive",
      });
    }
  };

  const pendingRequestsCount = receivedRequests.filter(r => r.status === 'PENDING').length;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Mes amis</h1>
            <p className="text-muted-foreground">
              Gérez vos connexions et trouvez de nouveaux amis dans la communauté
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {friends.length} ami{friends.length !== 1 ? 's' : ''}
            </Badge>
            {pendingRequestsCount > 0 && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {pendingRequestsCount} demande{pendingRequestsCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="friends" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Amis ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Demandes ({pendingRequestsCount})
            </TabsTrigger>
            <TabsTrigger value="sent" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Envoyées ({sentRequests.filter(r => r.status === 'PENDING').length})
            </TabsTrigger>
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Rechercher
            </TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mes amis</CardTitle>
                <CardDescription>
                  Liste de toutes vos connexions dans la communauté
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FriendsList
                  friends={friends}
                  loading={loading}
                  onRemoveFriend={handleRemoveFriend}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Demandes d'amis reçues</CardTitle>
                <CardDescription>
                  Gérez les demandes d'amis que vous avez reçues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FriendRequests
                  requests={receivedRequests.filter(r => r.status === 'PENDING')}
                  loading={loading}
                  onRespond={handleRespondToRequest}
                  type="received"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sent" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Demandes envoyées</CardTitle>
                <CardDescription>
                  Suivez le statut de vos demandes d'amis envoyées
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FriendRequests
                  requests={sentRequests}
                  loading={loading}
                  onRespond={() => {}}
                  type="sent"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rechercher des amis</CardTitle>
                <CardDescription>
                  Trouvez et connectez-vous avec d'autres membres de la communauté
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UserSearch
                  onSendFriendRequest={handleSendFriendRequest}
                  currentUserId={user?.id}
                  existingFriends={friends}
                  sentRequests={sentRequests}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}