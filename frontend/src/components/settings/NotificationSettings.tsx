import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Loader2, Bell, Mail, MessageSquare, Users, Calendar, Award } from 'lucide-react';

interface User {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
}

interface NotificationSettingsData {
  // Email notifications
  emailFriendRequests: boolean;
  emailMessages: boolean;
  emailEvents: boolean;
  emailForumUpdates: boolean;
  emailWeeklyDigest: boolean;
  emailSystemUpdates: boolean;

  // Push notifications
  pushFriendRequests: boolean;
  pushMessages: boolean;
  pushEvents: boolean;
  pushForumUpdates: boolean;

  // In-app notifications
  inAppFriendRequests: boolean;
  inAppMessages: boolean;
  inAppEvents: boolean;
  inAppForumUpdates: boolean;

  // Frequency settings
  digestFrequency: 'daily' | 'weekly' | 'monthly' | 'never';
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

interface NotificationSettingsProps {
  user: User | null;
  onSave: (data: NotificationSettingsData) => void;
  loading: boolean;
}

export function NotificationSettings({ user, onSave, loading }: NotificationSettingsProps) {
  const [formData, setFormData] = useState<NotificationSettingsData>({
    emailFriendRequests: true,
    emailMessages: true,
    emailEvents: true,
    emailForumUpdates: false,
    emailWeeklyDigest: true,
    emailSystemUpdates: true,

    pushFriendRequests: true,
    pushMessages: true,
    pushEvents: false,
    pushForumUpdates: false,

    inAppFriendRequests: true,
    inAppMessages: true,
    inAppEvents: true,
    inAppForumUpdates: true,

    digestFrequency: 'weekly',
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
  });

  const [hasChanges, setHasChanges] = useState(false);

  const handleSwitchChange = (field: keyof NotificationSettingsData) => (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked,
    }));
    setHasChanges(true);
  };

  const handleSelectChange = (field: keyof NotificationSettingsData) => (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
    setHasChanges(true);
  };

  const handleTimeChange = (field: keyof NotificationSettingsData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(formData);
    setHasChanges(false);
  };

  const NotificationGroup = ({
    title,
    description,
    icon: Icon,
    children
  }: {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    children: React.ReactNode;
  }) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5" />
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-3 pl-6">
        {children}
      </div>
    </div>
  );

  const NotificationItem = ({
    label,
    description,
    field,
    enabled
  }: {
    label: string;
    description: string;
    field: keyof NotificationSettingsData;
    enabled: boolean;
  }) => (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label htmlFor={field}>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={field}
        checked={enabled}
        onCheckedChange={handleSwitchChange(field)}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <NotificationGroup
        title="Notifications par email"
        description="Recevez des emails pour les activités importantes"
        icon={Mail}
      >
        <NotificationItem
          label="Demandes d'amis"
          description="Quand quelqu'un vous envoie une demande d'ami"
          field="emailFriendRequests"
          enabled={formData.emailFriendRequests}
        />
        <NotificationItem
          label="Messages"
          description="Quand vous recevez un nouveau message"
          field="emailMessages"
          enabled={formData.emailMessages}
        />
        <NotificationItem
          label="Événements"
          description="Rappels d'événements et nouvelles invitations"
          field="emailEvents"
          enabled={formData.emailEvents}
        />
        <NotificationItem
          label="Activité du forum"
          description="Réponses à vos messages et sujets suivis"
          field="emailForumUpdates"
          enabled={formData.emailForumUpdates}
        />
        <NotificationItem
          label="Résumé hebdomadaire"
          description="Un résumé des activités de la semaine"
          field="emailWeeklyDigest"
          enabled={formData.emailWeeklyDigest}
        />
        <NotificationItem
          label="Mises à jour système"
          description="Informations importantes sur l'association"
          field="emailSystemUpdates"
          enabled={formData.emailSystemUpdates}
        />
      </NotificationGroup>

      <Separator />

      {/* Push Notifications */}
      <NotificationGroup
        title="Notifications push"
        description="Notifications instantanées sur votre appareil"
        icon={Bell}
      >
        <NotificationItem
          label="Demandes d'amis"
          description="Notifications immédiates pour les demandes d'amis"
          field="pushFriendRequests"
          enabled={formData.pushFriendRequests}
        />
        <NotificationItem
          label="Messages"
          description="Notifications pour les nouveaux messages"
          field="pushMessages"
          enabled={formData.pushMessages}
        />
        <NotificationItem
          label="Événements"
          description="Rappels d'événements à venir"
          field="pushEvents"
          enabled={formData.pushEvents}
        />
        <NotificationItem
          label="Activité du forum"
          description="Réponses à vos messages de forum"
          field="pushForumUpdates"
          enabled={formData.pushForumUpdates}
        />
      </NotificationGroup>

      <Separator />

      {/* In-App Notifications */}
      <NotificationGroup
        title="Notifications dans l'application"
        description="Notifications visibles quand vous utilisez l'application"
        icon={MessageSquare}
      >
        <NotificationItem
          label="Demandes d'amis"
          description="Afficher les demandes d'amis dans l'interface"
          field="inAppFriendRequests"
          enabled={formData.inAppFriendRequests}
        />
        <NotificationItem
          label="Messages"
          description="Afficher les nouveaux messages"
          field="inAppMessages"
          enabled={formData.inAppMessages}
        />
        <NotificationItem
          label="Événements"
          description="Afficher les rappels d'événements"
          field="inAppEvents"
          enabled={formData.inAppEvents}
        />
        <NotificationItem
          label="Activité du forum"
          description="Afficher l'activité du forum"
          field="inAppForumUpdates"
          enabled={formData.inAppForumUpdates}
        />
      </NotificationGroup>

      <Separator />

      {/* Frequency Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          <h3 className="font-semibold">Fréquence des notifications</h3>
        </div>
        <div className="space-y-4 pl-6">
          <div className="space-y-2">
            <Label htmlFor="digest-frequency">Fréquence du résumé</Label>
            <select
              id="digest-frequency"
              value={formData.digestFrequency}
              onChange={handleSelectChange('digestFrequency')}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm max-w-xs"
            >
              <option value="daily">Quotidien</option>
              <option value="weekly">Hebdomadaire</option>
              <option value="monthly">Mensuel</option>
              <option value="never">Jamais</option>
            </select>
            <p className="text-sm text-muted-foreground">
              À quelle fréquence recevoir un résumé des activités
            </p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Quiet Hours */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          <h3 className="font-semibold">Heures de silence</h3>
        </div>
        <div className="space-y-4 pl-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="quiet-hours">Activer les heures de silence</Label>
              <p className="text-sm text-muted-foreground">
                Désactiver les notifications pendant certaines heures
              </p>
            </div>
            <Switch
              id="quiet-hours"
              checked={formData.quietHoursEnabled}
              onCheckedChange={handleSwitchChange('quietHoursEnabled')}
            />
          </div>

          {formData.quietHoursEnabled && (
            <div className="grid grid-cols-2 gap-4 max-w-xs">
              <div className="space-y-2">
                <Label htmlFor="quiet-start">Début</Label>
                <input
                  id="quiet-start"
                  type="time"
                  value={formData.quietHoursStart}
                  onChange={handleTimeChange('quietHoursStart')}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quiet-end">Fin</Label>
                <input
                  id="quiet-end"
                  type="time"
                  value={formData.quietHoursEnd}
                  onChange={handleTimeChange('quietHoursEnd')}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button 
          onClick={handleSave} 
          disabled={loading || !hasChanges}
          className="flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Bell className="h-4 w-4" />
          )}
          {loading ? 'Sauvegarde...' : 'Sauvegarder les préférences'}
        </Button>
      </div>
    </div>
  );
}