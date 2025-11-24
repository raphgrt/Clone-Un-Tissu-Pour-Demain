import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getAvatarUrl } from '@/lib/fileUtils';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MessageCircle,
  UserPlus,
  UserMinus,
  Users,
  Lock,
  Eye,
  Shield
} from 'lucide-react';

interface ProfileUser {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email?: string;
  phone?: string;
  address?: string;
  bio?: string;
  avatar?: string;
  baseRole: string;
  joinedAt: string;
  isActive: boolean;

  // Visibility settings
  emailVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  avatarVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
}

interface FriendshipStatus {
  areFriends: boolean;
  hasPendingRequest: boolean;
  sentByCurrentUser: boolean;
}

interface ProfileViewProps {
  userId: number;
  onSendFriendRequest?: (userId: number) => void;
  onRemoveFriend?: (userId: number) => void;
  onSendMessage?: (userId: number) => void;
}

// Simple toast implementation for now
const useToast = () => ({
  toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? ': ' + description : ''}`);
  }
});

export function ProfileView({ 
  userId, 
  onSendFriendRequest, 
  onRemoveFriend, 
  onSendMessage 
}: ProfileViewProps) {
  const { user: currentUser, token } = useAuth();
  const { toast } = useToast();
  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null);
  const [friendshipStatus, setFriendshipStatus] = useState<FriendshipStatus>({
    areFriends: false,
    hasPendingRequest: false,
    sentByCurrentUser: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId && token) {
      loadProfile();
    }
  }, [userId, token]);

  const loadProfile = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const profileResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setProfileUser(profileData);
      }

      if (currentUser && userId !== currentUser.id) {
        const friendshipResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/friends/status/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (friendshipResponse.ok) {
          const friendshipData = await friendshipResponse.json();
          setFriendshipStatus(friendshipData);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger le profil",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const canViewField = (visibility: string | undefined) => {
    if (!visibility) return false;

    switch (visibility) {
      case 'PUBLIC':
        return true;
      case 'FRIENDS_ONLY':
        return friendshipStatus.areFriends || userId === currentUser?.id;
      case 'PRIVATE':
        return userId === currentUser?.id;
      default:
        return false;
    }
  };

  const getVisibilityIcon = (visibility: string | undefined, canView: boolean) => {
    if (canView) return null;

    switch (visibility) {
      case 'FRIENDS_ONLY':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'PRIVATE':
        return <Lock className="h-4 w-4 text-red-500" />;
      default:
        return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const PrivacyMessage = ({ type }: { type: string }) => (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Shield className="h-4 w-4" />
      <span>
        {type === 'FRIENDS_ONLY' 
          ? 'Information visible aux amis uniquement'
          : 'Information privée'
        }
      </span>
    </div>
  );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800';
      case 'MODERATOR':
        return 'bg-blue-100 text-blue-800';
      case 'MEMBER':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="text-center py-8">
        <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-lg font-medium">Profil introuvable</p>
        <p className="text-sm text-muted-foreground">
          Ce profil n'existe pas ou n'est pas accessible
        </p>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === userId;

  const shouldShowAvatar = canViewField(profileUser.avatarVisibility);
  const avatarUrl = shouldShowAvatar ? getAvatarUrl(profileUser.avatar) : undefined;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatarUrl} alt={profileUser.firstName} />
                <AvatarFallback className="text-lg">
                  {profileUser.firstName[0]}{profileUser.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">
                  {profileUser.firstName} {profileUser.lastName}
                </h1>
                <p className="text-muted-foreground">@{profileUser.username}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={getRoleBadgeColor(profileUser.baseRole)}>
                    {profileUser.baseRole}
                  </Badge>
                  <Badge variant="outline">
                    Membre depuis {new Date(profileUser.joinedAt).toLocaleDateString('fr-FR')}
                  </Badge>
                  {friendshipStatus.areFriends && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Ami
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {!isOwnProfile && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSendMessage?.(userId)}
                  className="flex items-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message
                </Button>

                {friendshipStatus.areFriends ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRemoveFriend?.(userId)}
                    className="flex items-center gap-2 text-destructive hover:text-destructive"
                  >
                    <UserMinus className="h-4 w-4" />
                    Retirer
                  </Button>
                ) : friendshipStatus.hasPendingRequest ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled
                    className="flex items-center gap-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    {friendshipStatus.sentByCurrentUser ? 'Demande envoyée' : 'Demande reçue'}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => onSendFriendRequest?.(userId)}
                    className="flex items-center gap-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    Ajouter
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Profile Information */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Informations de contact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Email */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                {getVisibilityIcon(profileUser.emailVisibility, canViewField(profileUser.emailVisibility))}
              </div>
              {canViewField(profileUser.emailVisibility) ? (
                <p className="text-sm">{profileUser.email || 'Non renseigné'}</p>
              ) : (
                <PrivacyMessage type={profileUser.emailVisibility || 'PRIVATE'} />
              )}
            </div>

            <Separator />

            {/* Phone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Téléphone
                </Label>
                {getVisibilityIcon(profileUser.phoneVisibility, canViewField(profileUser.phoneVisibility))}
              </div>
              {canViewField(profileUser.phoneVisibility) ? (
                <p className="text-sm">{profileUser.phone || 'Non renseigné'}</p>
              ) : (
                <PrivacyMessage type={profileUser.phoneVisibility || 'PRIVATE'} />
              )}
            </div>

            <Separator />

            {/* Address */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Adresse
                </Label>
                {getVisibilityIcon(profileUser.addressVisibility, canViewField(profileUser.addressVisibility))}
              </div>
              {canViewField(profileUser.addressVisibility) ? (
                <p className="text-sm">{profileUser.address || 'Non renseigné'}</p>
              ) : (
                <PrivacyMessage type={profileUser.addressVisibility || 'PRIVATE'} />
              )}
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              À propos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Biographie</Label>
                {getVisibilityIcon(profileUser.bioVisibility, canViewField(profileUser.bioVisibility))}
              </div>
              {canViewField(profileUser.bioVisibility) ? (
                <p className="text-sm leading-relaxed">
                  {profileUser.bio || 'Aucune biographie renseignée'}
                </p>
              ) : (
                <PrivacyMessage type={profileUser.bioVisibility || 'PRIVATE'} />
              )}
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Membre depuis
              </Label>
              <p className="text-sm">
                {new Date(profileUser.joinedAt).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={`text-sm font-medium ${className}`}>
    {children}
  </span>
);