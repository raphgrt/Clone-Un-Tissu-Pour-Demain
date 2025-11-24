'use client';

import { useState, useEffect } from 'react';
import { apiService } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PermissionNames } from '@/types';
import { Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface UserPermissionsDisplayProps {
  userId: number;
  userName?: string;
}

interface UserPermissionsData {
  userId: number;
  permissions: string[];
  combinedPermissions: string;
}

export function UserPermissionsDisplay({ userId, userName }: UserPermissionsDisplayProps) {
  const [permissions, setPermissions] = useState<UserPermissionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/users/${userId}/permissions`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des permissions');
        }
        const data = await response.json();
        setPermissions(data);
      } catch (error: any) {
        console.error('Erreur:', error);
        toast.error(error.message || 'Erreur lors du chargement des permissions');
      } finally {
        setLoading(false);
      }
    };

    loadPermissions();
  }, [userId]);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center">Chargement des permissions...</p>
        </CardContent>
      </Card>
    );
  }

  if (!permissions) {
    return null;
  }

  const permissionsByCategory = permissions.permissions.reduce((acc, permKey) => {
    const permMeta = PermissionNames[permKey];
    if (!permMeta) return acc;

    if (!acc[permMeta.category]) {
      acc[permMeta.category] = [];
    }
    acc[permMeta.category].push({
      key: permKey,
      ...permMeta,
    });
    return acc;
  }, {} as Record<string, Array<{ key: string; name: string; description: string; category: string }>>);

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-sky-600" />
            <CardTitle className="text-lg">
              Permissions{userName ? ` de ${userName}` : ''}
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                Réduire
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                Développer
              </>
            )}
          </Button>
        </div>
        <CardDescription>
          {permissions.permissions.length} permission{permissions.permissions.length > 1 ? 's' : ''} active{permissions.permissions.length > 1 ? 's' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!expanded ? (
          <div className="flex flex-wrap gap-2">
            {permissions.permissions.slice(0, 6).map((permKey) => {
              const permMeta = PermissionNames[permKey];
              if (!permMeta) return null;

              return (
                <Badge
                  key={permKey}
                  variant="secondary"
                  className="text-xs"
                  title={permMeta.description}
                >
                  {permMeta.name}
                </Badge>
              );
            })}
            {permissions.permissions.length > 6 && (
              <Badge variant="outline" className="text-xs">
                +{permissions.permissions.length - 6} autres
              </Badge>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(permissionsByCategory).map(([category, perms]) => (
              <div key={category}>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground flex items-center gap-2">
                  <div className="h-px flex-1 bg-border" />
                  {category}
                  <div className="h-px flex-1 bg-border" />
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {perms.map((perm) => (
                    <div
                      key={perm.key}
                      className="flex items-start gap-2 p-2 rounded-lg bg-muted/50 border"
                    >
                      <Shield className="h-4 w-4 mt-0.5 text-sky-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{perm.name}</p>
                        <p className="text-xs text-muted-foreground">{perm.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
