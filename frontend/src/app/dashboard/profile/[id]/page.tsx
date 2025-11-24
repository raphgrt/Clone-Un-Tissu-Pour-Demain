'use client';

import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { ProfileView } from '@/components/profile/ProfileView';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const useToast = () => ({
  toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? ': ' + description : ''}`);
  }
});

interface UserProfilePageProps {
  params: {
    id: string;
  };
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const userId = parseInt(params.id);

  const handleSendFriendRequest = async (targetUserId: number) => {
    try {
      toast({
        title: "Demande envoyée",
        description: "Votre demande d'ami a été envoyée",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la demande d'ami",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFriend = async (targetUserId: number) => {
    try {
      toast({
        title: "Ami supprimé",
        description: "Cette personne a été retirée de votre liste d'amis",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer cet ami",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = (targetUserId: number) => {
    router.push(`/dashboard/messages?user=${targetUserId}`);
  };

  if (isNaN(userId)) {
    return (
      <DashboardLayout>
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold mb-2">Profil introuvable</h1>
            <p className="text-muted-foreground mb-4">
              L'identifiant du profil n'est pas valide
            </p>
            <Button onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Profil utilisateur</h1>
            <p className="text-muted-foreground">
              Consultez les informations du profil de ce membre
            </p>
          </div>
        </div>

        {/* Profile View */}
        <ProfileView
          userId={userId}
          onSendFriendRequest={handleSendFriendRequest}
          onRemoveFriend={handleRemoveFriend}
          onSendMessage={handleSendMessage}
        />
      </div>
    </DashboardLayout>
  );
}