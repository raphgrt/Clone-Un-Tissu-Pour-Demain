'use client';

import { useState, useEffect } from 'react';
import { Event } from '@/types';
import { apiService } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { EventCard } from '@/components/events/EventCard';
import { EventFilters, EventFilterState } from '@/components/events/EventFilters';
import { CreateEventDialog } from '@/components/events/CreateEventDialog';
import DashboardLayout from '@/components/DashboardLayout';
import { Calendar, Loader2 } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<EventFilterState>({
    search: '',
    showPastEvents: false,
    sortBy: 'date',
    onlyMyEvents: false,
  });

  const { user } = useAuth();
  const { toast } = useToast();

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getEvents();
      setEvents(data);
      setFilteredEvents(data);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les événements',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    let filtered = [...events];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(searchLower) ||
          event.description?.toLowerCase().includes(searchLower) ||
          event.location?.toLowerCase().includes(searchLower)
      );
    }

    if (!filters.showPastEvents) {
      const now = new Date();
      filtered = filtered.filter((event) => new Date(event.startDate) >= now);
    }

    if (filters.onlyMyEvents && user) {
      filtered = filtered.filter(
        (event) =>
          event.organizerId === user.id ||
          event.participants?.some((p) => p.userId === user.id)
      );
    }

    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date':
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        case 'participants':
          const aCount = a._count?.participants || a.participants?.length || 0;
          const bCount = b._count?.participants || b.participants?.length || 0;
          return bCount - aCount;
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredEvents(filtered);
  }, [events, filters, user]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* En-tête */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Événements</h1>
            <p className="text-muted-foreground">
              Découvrez et participez aux événements de l&apos;association
            </p>
          </div>
          <CreateEventDialog onEventCreated={fetchEvents} />
        </div>

        {/* Filtres */}
        <EventFilters onFilterChange={setFilters} />

        {/* Liste des événements */}
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">Aucun événement trouvé</h3>
            <p className="text-muted-foreground mb-6">
              {filters.search || filters.onlyMyEvents
                ? 'Essayez de modifier vos filtres'
                : 'Soyez le premier à créer un événement !'}
            </p>
            {!filters.search && !filters.onlyMyEvents && (
              <CreateEventDialog onEventCreated={fetchEvents} />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
