import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Loader2, User, Mail, Calendar, Clock } from 'lucide-react';

interface User {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  baseRole: string;
  joinedAt: string;
  isActive: boolean;
}

interface AccountSettingsData {
  username: string;
  firstName: string;
  lastName: string;
  language: string;
  timezone: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
}

interface AccountSettingsProps {
  user: User | null;
  onSave: (data: AccountSettingsData) => void;
  loading: boolean;
}

export function AccountSettings({ user, onSave, loading }: AccountSettingsProps) {
  const [formData, setFormData] = useState<AccountSettingsData>({
    username: '',
    firstName: '',
    lastName: '',
    language: 'fr',
    timezone: 'Europe/Paris',
    emailNotifications: true,
    marketingEmails: false,
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        username: user.username || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
      }));
    }
  }, [user]);

  const handleInputChange = (field: keyof AccountSettingsData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
    setHasChanges(true);
  };

  const handleSwitchChange = (field: keyof AccountSettingsData) => (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked,
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(formData);
    setHasChanges(false);
  };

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

  return (
    <div className="space-y-6">
      {/* Account Information */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5" />
          <h3 className="font-semibold">Informations du compte</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">Prénom</Label>
            <Input
              id="firstName"
              value={formData.firstName}
              onChange={handleInputChange('firstName')}
              placeholder="Votre prénom"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Nom</Label>
            <Input
              id="lastName"
              value={formData.lastName}
              onChange={handleInputChange('lastName')}
              placeholder="Votre nom"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="username">Nom d'utilisateur</Label>
          <Input
            id="username"
            value={formData.username}
            onChange={handleInputChange('username')}
            placeholder="votre.nom.utilisateur"
          />
          <p className="text-sm text-muted-foreground">
            Votre nom d'utilisateur sera visible par les autres membres
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Adresse email</Label>
          <Input
            id="email"
            type="email"
            value={user?.email || ''}
            disabled
            className="bg-muted"
          />
          <p className="text-sm text-muted-foreground">
            L'adresse email ne peut pas être modifiée depuis cette interface
          </p>
        </div>
      </div>

      <Separator />

      {/* Account Status */}
      <div className="space-y-4">
        <h3 className="font-semibold">Statut du compte</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Rôle</Label>
            <div className="flex items-center gap-2">
              <Badge className={getRoleBadgeColor(user?.baseRole || '')}>
                {user?.baseRole || 'MEMBER'}
              </Badge>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Statut</Label>
            <div className="flex items-center gap-2">
              <Badge variant={user?.isActive ? "secondary" : "destructive"}>
                {user?.isActive ? 'Actif' : 'Inactif'}
              </Badge>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Membre depuis</Label>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }) : 'Non disponible'}
          </div>
        </div>
      </div>

      <Separator />

      {/* Preferences */}
      <div className="space-y-4">
        <h3 className="font-semibold">Préférences</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="language">Langue</Label>
            <select
              id="language"
              value={formData.language}
              onChange={handleInputChange('language')}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Fuseau horaire</Label>
            <select
              id="timezone"
              value={formData.timezone}
              onChange={handleInputChange('timezone')}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="Europe/Paris">Europe/Paris (UTC+1)</option>
              <option value="Europe/London">Europe/London (UTC+0)</option>
              <option value="America/New_York">America/New_York (UTC-5)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (UTC-8)</option>
            </select>
          </div>
        </div>
      </div>

      <Separator />

      {/* Email Preferences */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          <h3 className="font-semibold">Préférences email</h3>
        </div>
        <div className="space-y-4 pl-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-notifications">Notifications par email</Label>
              <p className="text-sm text-muted-foreground">
                Recevoir des notifications pour les activités importantes
              </p>
            </div>
            <Switch
              id="email-notifications"
              checked={formData.emailNotifications}
              onCheckedChange={handleSwitchChange('emailNotifications')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="marketing-emails">Emails marketing</Label>
              <p className="text-sm text-muted-foreground">
                Recevoir des informations sur les nouveautés et événements
              </p>
            </div>
            <Switch
              id="marketing-emails"
              checked={formData.marketingEmails}
              onCheckedChange={handleSwitchChange('marketingEmails')}
            />
          </div>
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
            <User className="h-4 w-4" />
          )}
          {loading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
        </Button>
      </div>
    </div>
  );
}