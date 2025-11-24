'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Event } from '@/types';
import { apiService } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { EventDetails } from '@/components/events/EventDetails';
import { EditEventDialog } from '@/components/events/EditEventDialog';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface EventPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EventPage({ params }: EventPageProps) {
  const resolvedParams = use(params);
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchEvent = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getEvent(Number(resolvedParams.id));
      setEvent(data);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger l\'événement',
        variant: 'destructive',
      });
      router.push('/dashboard/events');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [resolvedParams.id]);

  const handleJoin = async () => {
    if (!event) return;

    setIsActionLoading(true);
    try {
      await apiService.joinEvent(event.id);
      toast({
        title: 'Inscription confirmée',
        description: 'Vous participez maintenant à cet événement',
      });
      await fetchEvent();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de rejoindre l\'événement',
        variant: 'destructive',
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!event)
      return;
    setIsActionLoading(true);
    try {
      await apiService.leaveEvent(event.id);
      toast({
        title: 'Désinscription confirmée',
        description: 'Vous ne participez plus à cet événement',
      });
      await fetchEvent();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de quitter l\'événement',
        variant: 'destructive',
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleEdit = () => {
    setShowEditDialog(true);
  };

  const handleDelete = async () => {
    if (!event)
      return;

    setIsActionLoading(true);
    try {
      await apiService.deleteEvent(event.id);
      toast({
        title: 'Événement supprimé',
        description: 'L\'événement a été supprimé avec succès',
      });
      router.push('/dashboard/events');
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de supprimer l\'événement',
        variant: 'destructive',
      });
    } finally {
      setIsActionLoading(false);
      setShowDeleteDialog(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (!event) {
    return (
      <DashboardLayout>
        <div className="text-center py-16 space-y-6">
          <h1 className="text-3xl font-bold">Événement introuvable</h1>
          <p className="text-muted-foreground">
            Cet événement n&apos;existe pas ou a été supprimé
          </p>
          <Link href="/dashboard/events">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux événements
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Bouton retour */}
        <div>
          <Link href="/dashboard/events">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux événements
            </Button>
          </Link>
        </div>

        {/* Détails de l'événement */}
        <EventDetails
          event={event}
          currentUserId={user?.id}
          onJoin={handleJoin}
          onLeave={handleLeave}
          onEdit={handleEdit}
          onDelete={() => setShowDeleteDialog(true)}
          isLoading={isActionLoading}
        />

        {/* Dialog de modification */}
        {showEditDialog && (
          <EditEventDialog
            event={event}
            open={showEditDialog}
            onOpenChange={setShowEditDialog}
            onEventUpdated={fetchEvent}
          />
        )}

        {/* Dialog de confirmation de suppression */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. L&apos;événement &quot;{event.title}&quot; sera définitivement supprimé.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
