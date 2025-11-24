'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiService } from '@/lib/api';
import DashboardLayout from '@/components/DashboardLayout';
import { AvatarUpload } from '@/components/profile/AvatarUpload';
import { PrivacySelector } from '@/components/profile/PrivacySelector';

const useToast = () => ({
  toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? ': ' + description : ''}`);
  }
});

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  avatar?: File | null;

  emailVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  avatarVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
}

export default function EditProfilePage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    avatar: null,
    emailVisibility: 'FRIENDS_ONLY',
    phoneVisibility: 'FRIENDS_ONLY',
    addressVisibility: 'FRIENDS_ONLY',
    bioVisibility: 'PUBLIC',
    avatarVisibility: 'PUBLIC',
  });

  // Load user profile data
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
        emailVisibility: user.emailVisibility || 'FRIENDS_ONLY',
        phoneVisibility: user.phoneVisibility || 'FRIENDS_ONLY',
        addressVisibility: user.addressVisibility || 'FRIENDS_ONLY',
        bioVisibility: user.bioVisibility || 'PUBLIC',
        avatarVisibility: user.avatarVisibility || 'PUBLIC',
      }));
    }
  }, [user]);

  const handleInputChange = (field: keyof ProfileFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handlePrivacyChange = (field: keyof ProfileFormData) => (
    value: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE'
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAvatarChange = (file: File | null) => {
    setFormData(prev => ({
      ...prev,
      avatar: file,
    }));
  };

  const handleSave = async () => {
    if (!token || !user?.id) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour modifier votre profil",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (key !== 'avatar' && value !== null && value !== undefined) {
          data.append(key, value.toString());
        }
      });

      if (formData.avatar) {
        data.append('avatar', formData.avatar);
      }

      const result = await apiService.updateUserProfileWithFile(user.id, data);

      if (!result) {
        throw new Error('Erreur lors de la mise à jour');
      }

      router.push('/dashboard/profile');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la mise à jour du profil",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Modifier mon profil</h1>
            <p className="text-muted-foreground">
              Personnalisez vos informations et contrôlez leur visibilité
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Avatar Section */}
          <Card>
            <CardHeader>
              <CardTitle>Photo de profil</CardTitle>
              <CardDescription>
                Ajoutez ou modifiez votre photo de profil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <AvatarUpload
                currentAvatar={user?.avatar}
                onAvatarChange={handleAvatarChange}
              />
              <PrivacySelector
                value={formData.avatarVisibility}
                onChange={handlePrivacyChange('avatarVisibility')}
              />
            </CardContent>
          </Card>

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de base</CardTitle>
              <CardDescription>
                Vos informations personnelles principales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de contact</CardTitle>
              <CardDescription>
                Contrôlez qui peut voir vos informations de contact
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email */}
              <div className="space-y-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  placeholder="votre.email@exemple.com"
                />
                <PrivacySelector
                  value={formData.emailVisibility}
                  onChange={handlePrivacyChange('emailVisibility')}
                />
              </div>

              <Separator />

              {/* Phone */}
              <div className="space-y-3">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={handleInputChange('phone')}
                  placeholder="+33 6 12 34 56 78"
                />
                <PrivacySelector
                  value={formData.phoneVisibility}
                  onChange={handlePrivacyChange('phoneVisibility')}
                />
              </div>

              <Separator />

              {/* Address */}
              <div className="space-y-3">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={handleInputChange('address')}
                  placeholder="123 Rue de l'Association, 75000 Paris"
                />
                <PrivacySelector
                  value={formData.addressVisibility}
                  onChange={handlePrivacyChange('addressVisibility')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Bio Section */}
          <Card>
            <CardHeader>
              <CardTitle>À propos de moi</CardTitle>
              <CardDescription>
                Partagez quelques informations sur vous et vos intérêts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="bio">Biographie</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={handleInputChange('bio')}
                  placeholder="Parlez un peu de vous, vos passions, votre engagement associatif..."
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.bio.length}/500 caractères
                </p>
              </div>
              <PrivacySelector
                value={formData.bioVisibility}
                onChange={handlePrivacyChange('bioVisibility')}
              />
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => router.back()}
              disabled={saving}
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}