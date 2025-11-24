'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/DashboardLayout';
import { RoleTags } from '@/components/RoleTags';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { getAvatarUrl } from '@/lib/fileUtils';
import { User, Mail, Phone, MapPin, Calendar, Edit, Bell, Key } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const useToast = () => ({
  toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? ': ' + description : ''}`);
  }
});

export default function ProfilePage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!user) {
    return null;
  }

  const handleSaveSettings = async (settingsData: any, type: string) => {
    if (!token || !user?.id) return;

    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(settingsData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la sauvegarde');
      }

      toast({
        title: "Paramètres sauvegardés",
        description: `Vos paramètres ${type} ont été mis à jour`,
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la sauvegarde",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header avec informations principales */}
        <div className="flex flex-col md:flex-row items-start md:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full md:w-auto">
            <Avatar className="h-20 w-20">
              <AvatarImage src={getAvatarUrl(user.avatar)} />
              <AvatarFallback className="text-lg">
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2 w-full sm:w-auto">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{user.firstName} {user.lastName}</h1>
                <p className="text-muted-foreground">@{user.username}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <RoleTags
                  baseRole={user.baseRole as any}
                  roles={user.roles}
                  size="md"
                />
                <Badge variant="outline" className="text-xs">
                  Membre depuis {new Date(user.joinedAt).toLocaleDateString('fr-FR')}
                </Badge>
              </div>
            </div>
          </div>
          <Button onClick={() => router.push('/dashboard/profile/edit')} className="w-full md:w-auto">
            <Edit className="mr-2 h-4 w-4" />
            Modifier le profil
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="activity" className="text-xs sm:text-sm">Activité</TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs sm:text-sm">
              <Bell className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Notifications</span>
              <span className="sm:hidden">Notif</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs sm:text-sm">
              <Key className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Sécurité
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Informations personnelles */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="h-5 w-5" />
                    Informations personnelles
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Bio</p>
                    <p className="text-sm text-muted-foreground break-words">{user.bio || 'Aucune bio renseignée'}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-start gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <span className="text-sm break-all">{user.email}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{user.phone || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <span className="text-sm break-words">{user.address || 'Non renseignée'}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Membre depuis le {new Date(user.joinedAt).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Statistiques */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Statistiques d'engagement</CardTitle>
                  <CardDescription>Votre participation dans l'association</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Événements participés</p>
                        <p className="text-xs text-muted-foreground">Depuis votre adhésion</p>
                      </div>
                      <div className="text-2xl font-bold text-primary">-</div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Messages forum</p>
                        <p className="text-xs text-muted-foreground">Discussions et réponses</p>
                      </div>
                      <div className="text-2xl font-bold text-primary">-</div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Heures bénévolat</p>
                        <p className="text-xs text-muted-foreground">Ce mois-ci</p>
                      </div>
                      <div className="text-2xl font-bold text-primary">-</div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-sm font-medium">Niveau d'engagement</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">Très actif</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Activité récente</CardTitle>
                <CardDescription>Vos dernières actions dans l'association</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center py-8">
                  Aucune activité récente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Paramètres de notifications
                </CardTitle>
                <CardDescription>
                  Choisissez comment et quand vous souhaitez être notifié
                </CardDescription>
              </CardHeader>
              <CardContent>
                <NotificationSettings
                  user={user}
                  onSave={(data) => handleSaveSettings(data, 'de notifications')}
                  loading={loading}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sécurité */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Sécurité du compte
                </CardTitle>
                <CardDescription>
                  Gérez votre mot de passe et la sécurité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Changer le mot de passe</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Modifiez votre mot de passe pour sécuriser votre compte
                    </p>
                    <Button>
                      Changer le mot de passe
                    </Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Sessions actives</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Gérez les appareils connectés à votre compte
                    </p>
                    <Button variant="outline">
                      Voir les sessions
                    </Button>
                  </div>

                  <div className="p-4 border rounded-lg border-destructive/50">
                    <h3 className="font-medium mb-2 text-destructive">Zone dangereuse</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Actions irréversibles sur votre compte
                    </p>
                    <div className="space-y-2">
                      <Button variant="outline" className="w-full justify-start">
                        Télécharger mes données
                      </Button>
                      <Button variant="destructive" className="w-full justify-start">
                        Supprimer le compte
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}