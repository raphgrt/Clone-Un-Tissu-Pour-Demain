'use client';

import { Event } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const participantCount = event._count?.participants || event.participants?.length || 0;
  const isFull = event.maxParticipants ? participantCount >= event.maxParticipants : false;
  const startDate = new Date(event.startDate);
  const endDate = event.endDate ? new Date(event.endDate) : null;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl mb-2">{event.title}</CardTitle>
            <CardDescription className="flex items-center gap-2 text-sm">
              <span>Organisé par {event.organizer.firstName} {event.organizer.lastName}</span>
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {event.isPublic ? (
              <Badge variant="default">Public</Badge>
            ) : (
              <Badge variant="secondary">Privé</Badge>
            )}
            {isFull && <Badge variant="destructive">Complet</Badge>}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {event.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(startDate, 'PPP', { locale: fr })}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(startDate, 'HH:mm', { locale: fr })}
              {endDate && ` - ${format(endDate, 'HH:mm', { locale: fr })}`}
            </span>
          </div>

          {event.location && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{event.location}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>
              {participantCount} participant{participantCount > 1 ? 's' : ''}
              {event.maxParticipants && ` / ${event.maxParticipants}`}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Link href={`/dashboard/events/${event.id}`} className="w-full">
          <Button className="w-full" variant="outline">
            Voir les détails
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
