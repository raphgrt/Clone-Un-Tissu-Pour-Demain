import { useState, useEffect } from 'react';
import { PrivacySelector } from '@/components/profile/PrivacySelector';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Loader2, Shield, Eye, Users, Lock } from 'lucide-react';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  bio?: string;
  emailVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
}

interface PrivacySettingsData {
  emailVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  profileVisibility: boolean;
  searchableByUsername: boolean;
  showOnlineStatus: boolean;
  allowFriendRequests: boolean;
}

interface PrivacySettingsProps {
  user: User | null;
  onSave: (data: PrivacySettingsData) => void;
  loading: boolean;
}

export function PrivacySettings({ user, onSave, loading }: PrivacySettingsProps) {
  const [formData, setFormData] = useState<PrivacySettingsData>({
    emailVisibility: 'FRIENDS_ONLY',
    phoneVisibility: 'FRIENDS_ONLY',
    addressVisibility: 'FRIENDS_ONLY',
    bioVisibility: 'PUBLIC',
    profileVisibility: true,
    searchableByUsername: true,
    showOnlineStatus: true,
    allowFriendRequests: true,
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        emailVisibility: user.emailVisibility || 'FRIENDS_ONLY',
        phoneVisibility: user.phoneVisibility || 'FRIENDS_ONLY',
        addressVisibility: user.addressVisibility || 'FRIENDS_ONLY',
        bioVisibility: user.bioVisibility || 'PUBLIC',
      }));
    }
  }, [user]);

  const handlePrivacyChange = (field: keyof PrivacySettingsData) => (
    value: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE'
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleSwitchChange = (field: keyof PrivacySettingsData) => (checked: boolean) => {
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

  const getVisibilityDescription = (level: string) => {
    switch (level) {
      case 'PUBLIC':
        return 'Visible par tous les membres';
      case 'FRIENDS_ONLY':
        return 'Visible par vos amis uniquement';
      case 'PRIVATE':
        return 'Visible par vous seulement';
      default:
        return '';
    }
  };

  const getVisibilityIcon = (level: string) => {
    switch (level) {
      case 'PUBLIC':
        return <Eye className="h-4 w-4 text-green-600" />;
      case 'FRIENDS_ONLY':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'PRIVATE':
        return <Lock className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Information Visibility */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          <h3 className="font-semibold">Visibilité des informations personnelles</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Contrôlez qui peut voir vos informations personnelles sur votre profil
        </p>

        <div className="space-y-6 pl-6">
          {/* Email Visibility */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-visibility" className="font-medium">
                  Adresse email
                </Label>
                <p className="text-sm text-muted-foreground">
                  Qui peut voir votre adresse email
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getVisibilityIcon(formData.emailVisibility)}
                <span className="text-sm text-muted-foreground">
                  {getVisibilityDescription(formData.emailVisibility)}
                </span>
              </div>
            </div>
            <PrivacySelector
              value={formData.emailVisibility}
              onChange={handlePrivacyChange('emailVisibility')}
            />
          </div>

          <Separator />

          {/* Phone Visibility */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="phone-visibility" className="font-medium">
                  Numéro de téléphone
                </Label>
                <p className="text-sm text-muted-foreground">
                  Qui peut voir votre numéro de téléphone
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getVisibilityIcon(formData.phoneVisibility)}
                <span className="text-sm text-muted-foreground">
                  {getVisibilityDescription(formData.phoneVisibility)}
                </span>
              </div>
            </div>
            <PrivacySelector
              value={formData.phoneVisibility}
              onChange={handlePrivacyChange('phoneVisibility')}
            />
          </div>

          <Separator />

          {/* Address Visibility */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="address-visibility" className="font-medium">
                  Adresse
                </Label>
                <p className="text-sm text-muted-foreground">
                  Qui peut voir votre adresse
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getVisibilityIcon(formData.addressVisibility)}
                <span className="text-sm text-muted-foreground">
                  {getVisibilityDescription(formData.addressVisibility)}
                </span>
              </div>
            </div>
            <PrivacySelector
              value={formData.addressVisibility}
              onChange={handlePrivacyChange('addressVisibility')}
            />
          </div>

          <Separator />

          {/* Bio Visibility */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="bio-visibility" className="font-medium">
                  Biographie
                </Label>
                <p className="text-sm text-muted-foreground">
                  Qui peut voir votre biographie
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getVisibilityIcon(formData.bioVisibility)}
                <span className="text-sm text-muted-foreground">
                  {getVisibilityDescription(formData.bioVisibility)}
                </span>
              </div>
            </div>
            <PrivacySelector
              value={formData.bioVisibility}
              onChange={handlePrivacyChange('bioVisibility')}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* General Privacy Settings */}
      <div className="space-y-4">
        <h3 className="font-semibold">Paramètres généraux de confidentialité</h3>
        <div className="space-y-4 pl-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="profile-visibility">Profil visible</Label>
              <p className="text-sm text-muted-foreground">
                Permettre aux autres membres de voir votre profil
              </p>
            </div>
            <Switch
              id="profile-visibility"
              checked={formData.profileVisibility}
              onCheckedChange={handleSwitchChange('profileVisibility')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="searchable">Recherchable par nom d'utilisateur</Label>
              <p className="text-sm text-muted-foreground">
                Permettre aux autres de vous trouver en recherchant votre nom d'utilisateur
              </p>
            </div>
            <Switch
              id="searchable"
              checked={formData.searchableByUsername}
              onCheckedChange={handleSwitchChange('searchableByUsername')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="online-status">Afficher le statut en ligne</Label>
              <p className="text-sm text-muted-foreground">
                Montrer aux autres quand vous êtes en ligne
              </p>
            </div>
            <Switch
              id="online-status"
              checked={formData.showOnlineStatus}
              onCheckedChange={handleSwitchChange('showOnlineStatus')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="friend-requests">Autoriser les demandes d'amis</Label>
              <p className="text-sm text-muted-foreground">
                Permettre aux autres membres de vous envoyer des demandes d'amis
              </p>
            </div>
            <Switch
              id="friend-requests"
              checked={formData.allowFriendRequests}
              onCheckedChange={handleSwitchChange('allowFriendRequests')}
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
            <Shield className="h-4 w-4" />
          )}
          {loading ? 'Sauvegarde...' : 'Sauvegarder les réglages'}
        </Button>
      </div>
    </div>
  );
}