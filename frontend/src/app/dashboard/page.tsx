'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiService } from '@/lib/api';
import { Event, User as UserType } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Calendar,
  MessageSquare,
  Users,
  User,
  Award,
  TrendingUp,
  Clock,
  MapPin,
  Plus,
  ArrowRight,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardPage() {
  const { user: currentUser } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [recentMembers, setRecentMembers] = useState<UserType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [eventsData, usersData] = await Promise.all([
          apiService.getEvents(),
          apiService.getUsers(),
        ]);

        const upcomingEvents = eventsData
          .filter(event => {
            const isFuture = new Date(event.startDate) >= new Date();
            const isParticipant = event.participants?.some(p => p.userId === currentUser?.id);
            const isOrganizer = event.organizerId === currentUser?.id;
            return isFuture && (isParticipant || isOrganizer);
          })
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
          .slice(0, 3);
        setEvents(upcomingEvents);

        const sortedUsers = usersData
          .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
          .slice(0, 3);
        setRecentMembers(sortedUsers);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [currentUser?.id]);

  const totalUpcomingEvents = events.length;

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const getDaysAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">
            Bienvenue sur votre espace membre, {currentUser?.firstName} {currentUser?.lastName}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Mes événements</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalUpcomingEvents}</div>
                  <p className="text-xs text-muted-foreground">
                    événements à venir
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Membres</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{recentMembers.length}</div>
                  <p className="text-xs text-muted-foreground">
                    membres actifs
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Statut membre</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentUser?.isActive ? 'Actif' : 'Inactif'}</div>
                  <p className="text-xs text-muted-foreground">
                    Depuis {format(new Date(currentUser?.joinedAt || ''), 'MMMM yyyy', { locale: fr })}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rôle</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentUser?.baseRole}</div>
                  <p className="text-xs text-muted-foreground">
                    {currentUser?.roles?.length || 0} rôle(s) personnalisé(s)
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Événements à venir
                  </CardTitle>
                  <CardDescription>
                    Vos prochains rendez-vous
                  </CardDescription>
                </div>
                <Button size="sm" asChild>
                  <Link href="/dashboard/events">
                    Voir tout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {events.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Aucun événement à venir
                </p>
              ) : (
                events.map((event) => {
                  const isParticipant = event.participants?.some(p => p.userId === currentUser?.id);
                  const participantCount = event._count?.participants || event.participants?.length || 0;

                  return (
                    <Link key={event.id} href={`/dashboard/events/${event.id}`}>
                      <div className="flex items-start space-x-4 p-3 rounded-lg border hover:border-primary transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-sm">{event.title}</h4>
                            {isParticipant && (
                              <Badge variant="secondary">Inscrit</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(event.startDate), 'PPP à HH:mm', { locale: fr })}
                            </div>
                            {event.location && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {event.location}
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {participantCount} participant{participantCount > 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
              <Button className="w-full" variant="outline" asChild>
                <Link href="/dashboard/events">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un événement
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Forum Activity */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Forum
                  </CardTitle>
                  <CardDescription>
                    Discussions de la communauté
                  </CardDescription>
                </div>
                <Button size="sm" asChild>
                  <Link href="/dashboard/forum">
                    Accéder
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center py-8">
                Le forum sera bientôt disponible
              </p>
              <Button className="w-full" variant="outline" asChild>
                <Link href="/dashboard/forum">
                  <Plus className="mr-2 h-4 w-4" />
                  Accéder au forum
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & New Members */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>Raccourcis vers les fonctions principales</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/dashboard/profile">
                  <User className="mr-2 h-4 w-4" />
                  Modifier mon profil
                </Link>
              </Button>
              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/dashboard/messages">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Mes messages
                </Link>
              </Button>
              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/dashboard/documents">
                  <Award className="mr-2 h-4 w-4" />
                  Documents & ressources
                </Link>
              </Button>
              {(currentUser?.baseRole === 'ADMIN' || currentUser?.baseRole === 'MODERATOR') && (
                <Button className="w-full justify-start" variant="outline" asChild>
                  <Link href="/dashboard/users">
                    <Users className="mr-2 h-4 w-4" />
                    Gérer les membres
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* New Members */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Nouveaux membres
              </CardTitle>
              <CardDescription>Accueillez les derniers arrivants</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Aucun nouveau membre
                </p>
              ) : (
                recentMembers.map((member) => {
                  const daysAgo = getDaysAgo(member.joinedAt);
                  return (
                    <div key={member.id} className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {getInitials(member.firstName, member.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{member.firstName} {member.lastName}</p>
                        <p className="text-xs text-muted-foreground">
                          Rejoint il y a {daysAgo} jour{daysAgo > 1 ? 's' : ''}
                        </p>
                      </div>
                      <Link href={`/dashboard/friends`}>
                        <Button size="sm" variant="outline">
                          Voir
                        </Button>
                      </Link>
                    </div>
                  );
                })
              )}
              <Button className="w-full" variant="outline" asChild>
                <Link href="/dashboard/users">
                  Voir tous les membres
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications récentes</CardTitle>
              <CardDescription>Restez au courant des actualités</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full"></div>
                  <p className="text-sm">Nouvel événement: Atelier créatif</p>
                </div>
                <p className="text-xs text-muted-foreground ml-4">Il y a 2 heures</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-secondary rounded-full"></div>
                  <p className="text-sm">Réponse à votre message forum</p>
                </div>
                <p className="text-xs text-muted-foreground ml-4">Il y a 4 heures</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-muted rounded-full"></div>
                  <p className="text-sm">Rappel: AG dans 5 jours</p>
                </div>
                <p className="text-xs text-muted-foreground ml-4">Il y a 1 jour</p>
              </div>

              <Button className="w-full" variant="outline">
                Voir toutes les notifications
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}