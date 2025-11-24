'use client';

import { Event, ParticipationStatus } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar, MapPin, Users, Clock, User, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface EventDetailsProps {
  event: Event;
  currentUserId?: number;
  onJoin?: () => void;
  onLeave?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isLoading?: boolean;
}

export function EventDetails({
  event,
  currentUserId,
  onJoin,
  onLeave,
  onEdit,
  onDelete,
  isLoading = false,
}: EventDetailsProps) {
  const participantCount = event._count?.participants || event.participants?.length || 0;
  const isFull = event.maxParticipants ? participantCount >= event.maxParticipants : false;
  const isOrganizer = currentUserId === event.organizerId;
  const isParticipant = event.participants?.some(p => p.userId === currentUserId);
  const startDate = new Date(event.startDate);
  const endDate = event.endDate ? new Date(event.endDate) : null;
  const isPast = startDate < new Date();

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2">{event.title}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>
                  Organisé par {event.organizer.firstName} {event.organizer.lastName}
                </span>
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {event.isPublic ? (
                <Badge variant="default">Public</Badge>
              ) : (
                <Badge variant="secondary">Privé</Badge>
              )}
              {event.isMandatory && (
                <Badge variant="destructive">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Obligatoire
                </Badge>
              )}
              {isFull && <Badge variant="destructive">Complet</Badge>}
              {isPast && <Badge variant="outline">Terminé</Badge>}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {event.description && (
            <>
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
              <Separator />
            </>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Date</p>
                  <p className="text-sm text-muted-foreground">
                    {format(startDate, 'PPP', { locale: fr })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Horaire</p>
                  <p className="text-sm text-muted-foreground">
                    {format(startDate, 'HH:mm', { locale: fr })}
                    {endDate && ` - ${format(endDate, 'HH:mm', { locale: fr })}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {event.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Lieu</p>
                    <p className="text-sm text-muted-foreground">{event.location}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Participants</p>
                  <p className="text-sm text-muted-foreground">
                    {participantCount} participant{participantCount > 1 ? 's' : ''}
                    {event.maxParticipants && ` / ${event.maxParticipants}`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-3">
            {isOrganizer ? (
              <>
                <Button onClick={onEdit} disabled={isLoading} variant="outline">
                  Modifier l&apos;événement
                </Button>
                <Button onClick={onDelete} disabled={isLoading} variant="destructive">
                  Supprimer l&apos;événement
                </Button>
              </>
            ) : (
              <>
                {isParticipant ? (
                  <Button onClick={onLeave} disabled={isLoading || isPast} variant="outline">
                    Se désinscrire
                  </Button>
                ) : (
                  <Button onClick={onJoin} disabled={isLoading || isFull || isPast}>
                    {isFull ? 'Événement complet' : isPast ? 'Événement terminé' : 'Participer'}
                  </Button>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Liste des participants */}
      {event.participants && event.participants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Participants ({event.participants.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {event.participants.map((participation) => (
                <div
                  key={participation.id}
                  className="flex items-center gap-3 p-3 border rounded-lg"
                >
                  <Avatar>
                    <AvatarFallback>
                      {getInitials(participation.user.firstName, participation.user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {participation.user.firstName} {participation.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      @{participation.user.username}
                    </p>
                  </div>
                  {participation.status === ParticipationStatus.CONFIRMED && (
                    <Badge variant="default" className="text-xs">Confirmé</Badge>
                  )}
                  {participation.status === ParticipationStatus.PENDING && (
                    <Badge variant="secondary" className="text-xs">En attente</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
