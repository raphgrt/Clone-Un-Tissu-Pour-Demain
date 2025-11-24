'use client';

import { useEffect, useState } from 'react';
import { Event } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Users, Clock, ArrowRight, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';

// Fonction pour calculer le statut de disponibilité
const getAvailabilityStatus = (event: Event): { label: string; variant: 'default' | 'secondary' | 'destructive' } => {
  if (!event.maxParticipants) {
    return { label: 'Places libres', variant: 'default' };
  }

  const participantCount = event._count?.participants || event.participants?.length || 0;
  const availableSpots = event.maxParticipants - participantCount;
  const percentageFilled = (participantCount / event.maxParticipants) * 100;

  if (availableSpots === 0) {
    return { label: 'Complet', variant: 'destructive' };
  } else if (percentageFilled >= 80) {
    return { label: 'Encore quelques places', variant: 'secondary' };
  } else {
    return { label: 'Places libres', variant: 'default' };
  }
};

export default function PublicEventsSection() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicEvents = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/events`);
        if (!response.ok) throw new Error('Erreur lors du chargement des événements');
        const data: Event[] = await response.json();
        const publicEvents = data
          .filter(event => event.isPublic && new Date(event.startDate) >= new Date())
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
          .slice(0, 6); // Limiter à 6 événements

        setEvents(publicEvents);
      } catch (error) {
        console.error('Erreur lors du chargement des événements:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPublicEvents();
  }, []);

  if (isLoading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-muted-foreground">Chargement des événements...</p>
          </div>
        </div>
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Événements à venir</h2>
            <p className="text-muted-foreground">Aucun événement public prévu pour le moment.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Événements à venir</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Découvrez nos prochains événements et rejoignez notre communauté
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const participantCount = event._count?.participants || event.participants?.length || 0;
            const availabilityStatus = getAvailabilityStatus(event);
            const startDate = new Date(event.startDate);
            const isPast = startDate < new Date();

            return (
              <Card key={event.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-xl leading-tight">{event.title}</CardTitle>
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      {event.isMandatory && (
                        <Badge variant="destructive" className="whitespace-nowrap">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Obligatoire
                        </Badge>
                      )}
                      {!isPast && (
                        <Badge variant={availabilityStatus.variant} className="whitespace-nowrap">
                          {availabilityStatus.label}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {event.description && (
                    <CardDescription className="line-clamp-2">
                      {event.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 flex-shrink-0" />
                      <span>{format(startDate, 'PPP', { locale: fr })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 flex-shrink-0" />
                      <span>
                        {format(startDate, 'HH:mm', { locale: fr })}
                        {event.endDate && ` - ${format(new Date(event.endDate), 'HH:mm', { locale: fr })}`}
                      </span>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 flex-shrink-0" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 flex-shrink-0" />
                      <span>
                        {participantCount} participant{participantCount > 1 ? 's' : ''}
                        {event.maxParticipants && ` / ${event.maxParticipants}`}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link href="/auth/login">
                      <Button className="w-full" variant="outline">
                        En savoir plus
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <Link href="/auth/login">
            <Button size="lg">
              Voir tous les événements
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
