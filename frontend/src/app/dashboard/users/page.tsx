'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiService } from '@/lib/api';
import { User, Role, Permission, PermissionNames, PermissionUtils } from '@/types';
import { RoleTags } from '@/components/RoleTags';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Users, UserPlus, Shield, AlertTriangle, Plus, Trash2, ChevronUp, ChevronDown, Edit2, Mail, User as UserIcon, Search, Filter, UserCog, Crown, ShieldCheck, Sparkles, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';


export default function UsersManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user: currentUser, isLoading } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'users');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editUserDialog, setEditUserDialog] = useState(false);
  const [assignRoleDialog, setAssignRoleDialog] = useState<{
    open: boolean;
    user?: User;
    selectedRoleId?: string;
  }>({ open: false });
  const [deleteUserDialog, setDeleteUserDialog] = useState<{
    open: boolean;
    user?: User;
  }>({ open: false });

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [createRoleDialog, setCreateRoleDialog] = useState(false);
  const [deleteRoleDialog, setDeleteRoleDialog] = useState<Role | null>(null);

  const [userFormData, setUserFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    baseRole: 'MEMBER' as 'ADMIN' | 'MODERATOR' | 'MEMBER',
    isActive: true,
  });

  const [roleFormData, setRoleFormData] = useState({
    name: '',
    description: '',
    color: '#99AAB5',
    hoist: false,
    mentionable: false,
  });
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  useEffect(() => {
    if (!isLoading && (!currentUser || (currentUser.baseRole !== 'ADMIN' && currentUser.baseRole !== 'MODERATOR'))) {
      router.push('/dashboard');
      return;
    }
  }, [currentUser, isLoading, router]);

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser) return;
      try {
        const [usersData, rolesData] = await Promise.all([
          apiService.getUsers(),
          apiService.getRoles(),
        ]);
        setUsers(usersData);
        setRoles(rolesData.sort((a, b) => b.position - a.position));
        if (rolesData.length > 0 && !selectedRole) {
          setSelectedRole(rolesData[0]);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        toast.error('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  useEffect(() => {
    if (selectedRole) {
      const activePerms = PermissionUtils.getActivePermissions(selectedRole.permissions);
      setSelectedPermissions(new Set(activePerms));
      setRoleFormData({
        name: selectedRole.name,
        description: selectedRole.description || '',
        color: selectedRole.color || '#99AAB5',
        hoist: selectedRole.hoist,
        mentionable: selectedRole.mentionable,
      });
    }
  }, [selectedRole]);

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      username: user.username,
      baseRole: user.baseRole,
      isActive: user.isActive,
    });
    setEditUserDialog(true);
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    try {
      const updated = await apiService.updateUser(selectedUser.id, userFormData);
      setUsers(users.map(u => u.id === updated.id ? updated : u));
      setEditUserDialog(false);
      toast.success('Utilisateur mis à jour avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    }
  };

  const handleAssignRole = async () => {
    if (!assignRoleDialog.user || !assignRoleDialog.selectedRoleId) return;

    try {
      await apiService.assignRole({
        userId: assignRoleDialog.user.id,
        roleId: parseInt(assignRoleDialog.selectedRoleId),
      });

      const updatedUsers = await apiService.getUsers();
      setUsers(updatedUsers);

      const updatedUser = updatedUsers.find(u => u.id === assignRoleDialog.user!.id);

      setAssignRoleDialog({
        open: true,
        user: updatedUser,
        selectedRoleId: undefined
      });

      toast.success('Rôle assigné avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'assignation du rôle');
    }
  };

  const handleRemoveRole = async (userId: number, roleId: number) => {
    try {
      await apiService.removeUserRole(userId, roleId);

      const updatedUsers = await apiService.getUsers();
      setUsers(updatedUsers);

      if (assignRoleDialog.open && assignRoleDialog.user?.id === userId) {
        const updatedUser = updatedUsers.find(u => u.id === userId);
        setAssignRoleDialog(prev => ({
          ...prev,
          user: updatedUser
        }));
      }

      toast.success('Rôle retiré avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression du rôle');
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUserDialog.user) return;

    try {
      await apiService.deleteUser(deleteUserDialog.user.id);

      setUsers(users.filter(u => u.id !== deleteUserDialog.user!.id));
      setDeleteUserDialog({ open: false });
      toast.success('Utilisateur supprimé avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression');
    }
  };

  const handleCreateRole = async () => {
    try {
      const newRole = await apiService.createRole({
        ...roleFormData,
        permissionNames: Array.from(selectedPermissions),
      });

      setRoles([...roles, newRole].sort((a, b) => b.position - a.position));
      setCreateRoleDialog(false);
      setRoleFormData({
        name: '',
        description: '',
        color: '#99AAB5',
        hoist: false,
        mentionable: false,
      });
      setSelectedPermissions(new Set());
      toast.success('Rôle créé avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la création du rôle');
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedRole) return;

    try {
      const updatedRole = await apiService.updateRole(selectedRole.id, {
        ...roleFormData,
        permissionNames: Array.from(selectedPermissions),
      });

      setRoles(roles.map(r => r.id === updatedRole.id ? updatedRole : r).sort((a, b) => b.position - a.position));
      setSelectedRole(updatedRole);
      toast.success('Rôle mis à jour avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la mise à jour du rôle');
    }
  };

  const handleDeleteRole = async (role: Role) => {
    try {
      await apiService.deleteRole(role.id);
      setRoles(roles.filter(r => r.id !== role.id));
      if (selectedRole?.id === role.id) {
        setSelectedRole(roles.find(r => r.id !== role.id) || null);
      }
      setDeleteRoleDialog(null);
      toast.success('Rôle supprimé avec succès');
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression du rôle');
    }
  };

  const handleMoveRole = async (role: Role, direction: 'up' | 'down') => {
    const currentIndex = roles.findIndex(r => r.id === role.id);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === roles.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const targetRole = roles[targetIndex];

    try {
      await apiService.updateRole(role.id, { position: targetRole.position });
      await apiService.updateRole(targetRole.id, { position: role.position });

      const updatedRoles = await apiService.getRoles();
      setRoles(updatedRoles.sort((a, b) => b.position - a.position));
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors du déplacement du rôle');
    }
  };

  const togglePermission = (permKey: string) => {
    const newPerms = new Set(selectedPermissions);
    if (newPerms.has(permKey)) {
      newPerms.delete(permKey);
    } else {
      newPerms.add(permKey);
    }
    setSelectedPermissions(newPerms);
  };

  const permissionsByCategory = useMemo(() => {
    return Object.entries(PermissionNames).reduce((acc, [key, value]) => {
      if (!acc[value.category]) {
        acc[value.category] = [];
      }
      acc[value.category].push({ key, ...value });
      return acc;
    }, {} as Record<string, Array<{ key: string; name: string; description: string; category: string }>>);
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = searchTerm === '' ||
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole = roleFilter === 'all' || user.baseRole === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  if (!currentUser || (currentUser.baseRole !== 'ADMIN' && currentUser.baseRole !== 'MODERATOR')) {
    return null;
  }

  return (
    <div className="space-y-8 p-4 sm:p-6">
      {/* En-tête avec gradient */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 p-6 sm:p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.5))]" />
        <div className="relative">
          {/* Bouton retour vers le dashboard */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 mb-4 text-white/90 hover:text-white transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Retour au Dashboard</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <UserCog className="h-6 w-6 sm:h-8 sm:w-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">Gestion des Utilisateurs</h1>
              <p className="text-blue-100 mt-1 text-sm sm:text-lg">
                Gérez les utilisateurs, leurs rôles et les permissions de l'association
              </p>
            </div>
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="font-medium">Dashboard</span>
            </Link>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2 h-12 bg-muted/50">
          <TabsTrigger value="users" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Users className="h-4 w-4" />
            Utilisateurs
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Shield className="h-4 w-4" />
            Rôles
          </TabsTrigger>
        </TabsList>

        {/* Onglet Utilisateurs */}
        <TabsContent value="users" className="space-y-6">
          {/* Statistiques avec design amélioré */}
          <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
            <Card className="relative overflow-hidden transition-all hover:shadow-lg hover:scale-105 border-2 group">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Utilisateurs</CardTitle>
                <div className="p-1.5 sm:p-2 bg-sky-100 dark:bg-sky-900 rounded-lg">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 text-sky-600 dark:text-sky-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400">{users.length}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  <span className="truncate">{filteredUsers.length} affichés</span>
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden transition-all hover:shadow-lg hover:scale-105 border-2 group">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Administrateurs</CardTitle>
                <div className="p-1.5 sm:p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                  <Crown className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 dark:text-red-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-red-600 dark:text-red-400">
                  {users.filter(u => u.baseRole === 'ADMIN').length}
                </div>
                <p className="text-xs text-muted-foreground mt-2 truncate">
                  {((users.filter(u => u.baseRole === 'ADMIN').length / users.length) * 100).toFixed(0)}% du total
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden transition-all hover:shadow-lg hover:scale-105 border-2 group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Modérateurs</CardTitle>
                <div className="p-1.5 sm:p-2 bg-amber-100 dark:bg-amber-900 rounded-lg">
                  <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400">
                  {users.filter(u => u.baseRole === 'MODERATOR').length}
                </div>
                <p className="text-xs text-muted-foreground mt-2 truncate">
                  {((users.filter(u => u.baseRole === 'MODERATOR').length / users.length) * 100).toFixed(0)}% du total
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden transition-all hover:shadow-lg hover:scale-105 border-2 group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Membres</CardTitle>
                <div className="p-1.5 sm:p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <UserIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 dark:text-green-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
                  {users.filter(u => u.baseRole === 'MEMBER').length}
                </div>
                <p className="text-xs text-muted-foreground mt-2 truncate">
                  {((users.filter(u => u.baseRole === 'MEMBER').length / users.length) * 100).toFixed(0)}% du total
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Barre de recherche et filtre avec design amélioré - DÉPLACÉE ICI */}
          <Card className="border-2 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom, email ou username..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 sm:pl-11 h-10 sm:h-11 text-sm sm:text-base border-2 focus:border-sky-500 transition-colors"
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full sm:w-[220px] h-10 sm:h-11 border-2">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <SelectValue placeholder="Filtrer par rôle" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Tous les rôles
                      </div>
                    </SelectItem>
                    <SelectItem value="ADMIN">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-red-500" />
                        Administrateurs
                      </div>
                    </SelectItem>
                    <SelectItem value="MODERATOR">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-amber-500" />
                        Modérateurs
                      </div>
                    </SelectItem>
                    <SelectItem value="MEMBER">
                      <div className="flex items-center gap-2">
                        <UserIcon className="h-4 w-4 text-green-500" />
                        Membres
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>      {/* Table des utilisateurs avec design moderne */}
      <Card className="border-2 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                Liste des Utilisateurs
              </CardTitle>
              <CardDescription className="mt-1 text-xs sm:text-sm">
                {filteredUsers.length} utilisateur{filteredUsers.length > 1 ? 's' : ''} {searchTerm || roleFilter !== 'all' ? 'trouvé(s)' : 'au total'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* Vue Desktop - Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="font-semibold">Utilisateur</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Rôles</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="font-semibold">Inscription</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Search className="h-10 w-10 opacity-50" />
                        <p className="text-lg font-medium">Aucun utilisateur trouvé</p>
                        <p className="text-sm">Essayez de modifier vos critères de recherche</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow 
                      key={user.id} 
                      className="hover:bg-muted/50 transition-colors group"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-semibold shadow-md">
                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-base">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <span className="opacity-60">@</span>{user.username}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleTags
                          baseRole={user.baseRole as any}
                          roles={user.roles}
                          size="sm"
                        />
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isActive ? "default" : "secondary"}
                          className={user.isActive ? "bg-green-500 hover:bg-green-600" : ""}
                        >
                          {user.isActive ? '✓ Actif' : 'Inactif'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.joinedAt).toLocaleDateString('fr-FR', { 
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditUser(user)}
                            className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setAssignRoleDialog({ open: true, user })
                            }
                            className="hover:bg-green-50 hover:text-green-600 hover:border-green-300"
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                          {currentUser.baseRole === 'ADMIN' && user.id !== currentUser.id && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setDeleteUserDialog({ open: true, user })
                              }
                              className="hover:bg-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Vue Mobile - Cards */}
          <div className="md:hidden divide-y">
            {filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center gap-3 text-muted-foreground py-12 px-4">
                <Search className="h-12 w-12 opacity-50" />
                <p className="text-base font-medium">Aucun utilisateur trouvé</p>
                <p className="text-sm text-center">Essayez de modifier vos critères de recherche</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <div 
                  key={user.id}
                  className="p-4 hover:bg-muted/30 transition-colors"
                >
                  {/* Header de la carte utilisateur */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-semibold shadow-md flex-shrink-0">
                      {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base truncate">
                        {user.firstName} {user.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        @{user.username}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge 
                          variant={user.isActive ? "default" : "secondary"}
                          className={`text-xs ${user.isActive ? "bg-green-500" : ""}`}
                        >
                          {user.isActive ? '✓ Actif' : 'Inactif'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Informations */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Shield className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <RoleTags
                          baseRole={user.baseRole as any}
                          roles={user.roles}
                          size="sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Inscrit le {new Date(user.joinedAt).toLocaleDateString('fr-FR', { 
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditUser(user)}
                      className="flex-1 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                    >
                      <Edit2 className="h-4 w-4 mr-1" />
                      Modifier
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setAssignRoleDialog({ open: true, user })
                      }
                      className="flex-1 hover:bg-green-50 hover:text-green-600 hover:border-green-300"
                    >
                      <UserPlus className="h-4 w-4 mr-1" />
                      Rôle
                    </Button>
                    {currentUser.baseRole === 'ADMIN' && user.id !== currentUser.id && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          setDeleteUserDialog({ open: true, user })
                        }
                        className="w-full hover:bg-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Supprimer
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog d'édition utilisateur */}
      <Dialog open={editUserDialog} onOpenChange={setEditUserDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier l'Utilisateur</DialogTitle>
            <DialogDescription>
              Modifiez les informations de {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="user-firstName">Prénom</Label>
                <Input
                  id="user-firstName"
                  value={userFormData.firstName}
                  onChange={(e) => setUserFormData({ ...userFormData, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-lastName">Nom</Label>
                <Input
                  id="user-lastName"
                  value={userFormData.lastName}
                  onChange={(e) => setUserFormData({ ...userFormData, lastName: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={userFormData.email}
                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-username">Nom d'utilisateur</Label>
              <Input
                id="user-username"
                value={userFormData.username}
                onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
              />
            </div>

            {currentUser?.baseRole === 'ADMIN' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="user-baseRole">Rôle de base</Label>
                  <Select
                    value={userFormData.baseRole}
                    onValueChange={(value: any) => setUserFormData({ ...userFormData, baseRole: value })}
                  >
                    <SelectTrigger id="user-baseRole">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">Membre</SelectItem>
                      <SelectItem value="MODERATOR">Modérateur</SelectItem>
                      <SelectItem value="ADMIN">Administrateur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="user-isActive"
                    checked={userFormData.isActive}
                    onCheckedChange={(checked) => setUserFormData({ ...userFormData, isActive: checked })}
                  />
                  <Label htmlFor="user-isActive" className="cursor-pointer">
                    Compte actif
                  </Label>
                </div>
              </>
            )}

            {selectedUser && selectedUser.roles && selectedUser.roles.length > 0 && (
              <div className="space-y-2">
                <Label>Rôles personnalisés</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedUser.roles.map((role) => (
                    <Badge
                      key={role.id}
                      variant="secondary"
                      className="flex items-center gap-2"
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: role.color || '#99AAB5' }}
                      />
                      {role.name}
                      <button
                        onClick={() => handleRemoveRole(selectedUser.id, role.id)}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUserDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateUser}>
              Sauvegarder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog d'assignation de rôle */}
      <Dialog open={assignRoleDialog.open} onOpenChange={(open: boolean) => setAssignRoleDialog({ open })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5" />
              Gérer les Rôles
            </DialogTitle>
            <DialogDescription>
              Gérez les rôles personnalisés de {assignRoleDialog.user?.firstName} {assignRoleDialog.user?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Rôle de base (non modifiable) */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Rôle de base (permanent)</Label>
              <div className="p-3 bg-muted/50 rounded-lg border">
                <Badge
                  variant="secondary"
                  className="text-sm px-3 py-1.5 border-0 text-white font-medium"
                  style={{
                    backgroundColor: 
                      assignRoleDialog.user?.baseRole === 'ADMIN' ? '#dc2626' :
                      assignRoleDialog.user?.baseRole === 'MODERATOR' ? '#f59e0b' : '#10b981'
                  }}
                >
                  {assignRoleDialog.user?.baseRole === 'ADMIN' && 'Administrateur'}
                  {assignRoleDialog.user?.baseRole === 'MODERATOR' && 'Modérateur'}
                  {assignRoleDialog.user?.baseRole === 'MEMBER' && 'Membre'}
                </Badge>
              </div>
            </div>

            {/* Rôles personnalisés actuels */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                Rôles personnalisés ({assignRoleDialog.user?.roles.length || 0})
              </Label>
              {assignRoleDialog.user && assignRoleDialog.user.roles.length > 0 ? (
                <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg border max-h-[200px] overflow-y-auto">
                  {assignRoleDialog.user.roles.map((role) => (
                    <Badge
                      key={role.id}
                      variant="outline"
                      className="text-sm px-3 py-1.5 border-2 transition-all hover:scale-105"
                      style={{
                        backgroundColor: role.color || '#99AAB5',
                        borderColor: role.color || '#99AAB5',
                        color: 'white',
                      }}
                    >
                      <div
                        className="w-2 h-2 rounded-full mr-2 bg-white/30"
                      />
                      {role.name}
                      <button
                        onClick={() => handleRemoveRole(assignRoleDialog.user!.id, role.id)}
                        className="ml-2 hover:text-red-200 hover:bg-red-500/20 rounded px-1 transition-colors"
                        title="Retirer ce rôle"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-muted/30 rounded-lg border border-dashed text-center">
                  <p className="text-sm text-muted-foreground">
                    Aucun rôle personnalisé assigné
                  </p>
                </div>
              )}
            </div>

            {/* Séparateur */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Ajouter un nouveau rôle
                </span>
              </div>
            </div>

            {/* Sélection d'un nouveau rôle */}
            <div className="space-y-2">
              <Label>Sélectionner un rôle à ajouter</Label>
              <Select
                value={assignRoleDialog.selectedRoleId}
                onValueChange={(value: string) =>
                  setAssignRoleDialog(prev => ({ ...prev, selectedRoleId: value }))
                }
              >
                <SelectTrigger className="h-11 border-2">
                  <SelectValue placeholder="Choisir un rôle..." />
                </SelectTrigger>
                <SelectContent>
                  {roles
                    .filter(role => {
                      const alreadyAssigned = assignRoleDialog.user?.roles.some(r => r.id === role.id);
                      return !alreadyAssigned;
                    })
                    .map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0 ring-2 ring-white"
                            style={{ backgroundColor: role.color || '#99AAB5' }}
                          />
                          <div className="flex flex-col">
                            <span className="font-medium">{role.name}</span>
                            {role.description && (
                              <span className="text-xs text-muted-foreground">
                                {role.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {assignRoleDialog.user &&
                roles.filter(r => !assignRoleDialog.user!.roles.some(ur => ur.id === r.id)).length === 0 && (
                  <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-sm text-green-800 dark:text-green-200 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Tous les rôles disponibles sont déjà assignés !
                    </p>
                  </div>
                )}
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setAssignRoleDialog({ open: false })}
            >
              Fermer
            </Button>
            <Button
              onClick={handleAssignRole}
              disabled={!assignRoleDialog.selectedRoleId}
              className="bg-sky-600 hover:bg-sky-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter ce rôle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de suppression */}
      <Dialog open={deleteUserDialog.open} onOpenChange={(open: boolean) => setDeleteUserDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer l'Utilisateur</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer {deleteUserDialog.user?.firstName} {deleteUserDialog.user?.lastName} ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteUserDialog({ open: false })}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </TabsContent>

        {/* Onglet Rôles */}
        <TabsContent value="roles" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Gestion des Rôles</h2>
              <p className="text-muted-foreground mt-1">Créez et configurez les rôles personnalisés</p>
            </div>
            <Button
              onClick={() => setCreateRoleDialog(true)}
              className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-lg"
            >
              <Plus className="mr-2 h-4 w-4" />
              Nouveau Rôle
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Liste des rôles avec design amélioré */}
            <Card className="md:col-span-1 border-2 shadow-md">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Rôles ({roles.length})
                </CardTitle>
                <CardDescription>
                  Sélectionnez pour modifier
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 pt-4 max-h-[600px] overflow-y-auto">
                {roles.map((role, index) => (
                  <div
                    key={role.id}
                    className={`
                      p-3 rounded-lg border-2 cursor-pointer transition-all
                      ${selectedRole?.id === role.id 
                        ? 'bg-sky-50 dark:bg-sky-950 border-sky-500 shadow-md scale-105' 
                        : 'hover:bg-accent/50 hover:border-sky-200 dark:hover:border-sky-800'
                      }
                      ${role.isDefault ? 'border-dashed' : ''}
                    `}
                    onClick={() => setSelectedRole(role)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        <div
                          className="w-4 h-4 rounded-full shadow-sm ring-2 ring-white dark:ring-slate-900"
                          style={{ backgroundColor: role.color || '#99AAB5' }}
                        />
                        <span className="font-semibold">{role.name}</span>
                        {role.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            Par défaut
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 hover:bg-sky-100 dark:hover:bg-sky-900"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveRole(role, 'up');
                          }}
                          disabled={index === 0 || role.isDefault}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 hover:bg-sky-100 dark:hover:bg-sky-900"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveRole(role, 'down');
                          }}
                          disabled={index === roles.length - 1 || role.isDefault}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1 bg-muted/50 px-2 py-1 rounded">
                        <Users className="h-3 w-3" />
                        <span className="font-medium">{role._count?.userRoles || 0}</span>
                      </div>
                      {role.hoist && (
                        <Badge variant="outline" className="text-xs">
                          Séparé
                        </Badge>
                      )}
                      {role.mentionable && (
                        <Badge variant="outline" className="text-xs">
                          @mention
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Éditeur de rôle avec design amélioré */}
            {selectedRole && (
              <Card className="md:col-span-2 border-2 shadow-md">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full shadow-md ring-2 ring-white dark:ring-slate-900"
                        style={{ backgroundColor: selectedRole.color || '#99AAB5' }}
                      />
                      Modifier: {selectedRole.name}
                    </CardTitle>
                    {!selectedRole.isDefault && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteRoleDialog(selectedRole)}
                        className="hover:bg-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  {/* Informations de base avec design amélioré */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="role-name" className="text-sm font-semibold">Nom du rôle</Label>
                        <Input
                          id="role-name"
                          value={roleFormData.name}
                          onChange={(e) => setRoleFormData({ ...roleFormData, name: e.target.value })}
                          disabled={selectedRole.isDefault}
                          className="border-2 focus:border-sky-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role-color" className="text-sm font-semibold">Couleur</Label>
                        <div className="flex gap-2">
                          <div className="relative">
                            <Input
                              id="role-color"
                              type="color"
                              value={roleFormData.color}
                              onChange={(e) => setRoleFormData({ ...roleFormData, color: e.target.value })}
                              className="w-16 h-10 p-1 cursor-pointer border-2"
                            />
                          </div>
                          <Input
                            value={roleFormData.color}
                            onChange={(e) => setRoleFormData({ ...roleFormData, color: e.target.value })}
                            placeholder="#99AAB5"
                            className="border-2 focus:border-sky-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="role-description" className="text-sm font-semibold">Description</Label>
                      <Textarea
                        id="role-description"
                        value={roleFormData.description}
                        onChange={(e) => setRoleFormData({ ...roleFormData, description: e.target.value })}
                        rows={2}
                        className="border-2 focus:border-sky-500"
                        placeholder="Décrivez ce rôle..."
                      />
                    </div>

                    <div className="flex gap-6 p-4 bg-muted/30 rounded-lg border-2">
                      <div className="flex items-center space-x-3">
                        <Switch
                          id="role-hoist"
                          checked={roleFormData.hoist}
                          onCheckedChange={(checked) => setRoleFormData({ ...roleFormData, hoist: checked })}
                          className="data-[state=checked]:bg-sky-500"
                        />
                        <Label htmlFor="role-hoist" className="cursor-pointer font-medium">
                          Afficher séparément
                        </Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Switch
                          id="role-mentionable"
                          checked={roleFormData.mentionable}
                          onCheckedChange={(checked) => setRoleFormData({ ...roleFormData, mentionable: checked })}
                          className="data-[state=checked]:bg-sky-500"
                        />
                        <Label htmlFor="role-mentionable" className="cursor-pointer font-medium">
                          Mentionnable
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Permissions avec design amélioré */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-sky-50 to-blue-50 dark:from-sky-950 dark:to-blue-950 rounded-lg border-2">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Permissions
                      </h3>
                      <Badge variant="secondary" className="text-base px-3 py-1">
                        {selectedPermissions.size} sélectionnée(s)
                      </Badge>
                    </div>

                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2 border-2 rounded-lg p-4">
                      {Object.entries(permissionsByCategory).map(([category, perms]) => (
                        <div key={category} className="space-y-3">
                          <h4 className="font-bold text-sm text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center gap-2">
                            <div className="w-1 h-4 bg-sky-500 rounded-full" />
                            {category}
                          </h4>
                          <div className="space-y-2 pl-4 border-l-2 border-sky-200 dark:border-sky-800">
                            {perms.map((perm) => (
                              <div
                                key={perm.key}
                                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent/50 transition-colors border"
                              >
                                <Checkbox
                                  id={`perm-${perm.key}`}
                                  checked={selectedPermissions.has(perm.key)}
                                  onCheckedChange={() => togglePermission(perm.key)}
                                  disabled={selectedRole.isDefault && perm.key === 'ADMINISTRATOR'}
                                  className="mt-1"
                                />
                                <div className="flex-1">
                                  <Label
                                    htmlFor={`perm-${perm.key}`}
                                    className="cursor-pointer font-semibold text-sm"
                                  >
                                    {perm.name}
                                  </Label>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {perm.description}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button 
                      onClick={handleUpdateRole}
                      disabled={selectedRole.isDefault && roleFormData.name !== selectedRole.name}
                      className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-lg"
                    >
                      <Shield className="mr-2 h-4 w-4" />
                      Sauvegarder les Modifications
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog de création de rôle */}
      <Dialog open={createRoleDialog} onOpenChange={setCreateRoleDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Créer un Nouveau Rôle</DialogTitle>
            <DialogDescription>
              Définissez un nouveau rôle avec ses permissions
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="new-role-name">Nom du rôle</Label>
                <Input
                  id="new-role-name"
                  value={roleFormData.name}
                  onChange={(e) => setRoleFormData({ ...roleFormData, name: e.target.value })}
                  placeholder="Nouveau rôle"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-role-color">Couleur</Label>
                <div className="flex gap-2">
                  <Input
                    id="new-role-color"
                    type="color"
                    value={roleFormData.color}
                    onChange={(e) => setRoleFormData({ ...roleFormData, color: e.target.value })}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={roleFormData.color}
                    onChange={(e) => setRoleFormData({ ...roleFormData, color: e.target.value })}
                    placeholder="#99AAB5"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-role-description">Description</Label>
              <Textarea
                id="new-role-description"
                value={roleFormData.description}
                onChange={(e) => setRoleFormData({ ...roleFormData, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="new-role-hoist"
                  checked={roleFormData.hoist}
                  onCheckedChange={(checked) => setRoleFormData({ ...roleFormData, hoist: checked })}
                />
                <Label htmlFor="new-role-hoist" className="cursor-pointer">
                  Afficher séparément
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="new-role-mentionable"
                  checked={roleFormData.mentionable}
                  onCheckedChange={(checked) => setRoleFormData({ ...roleFormData, mentionable: checked })}
                />
                <Label htmlFor="new-role-mentionable" className="cursor-pointer">
                  Mentionnable
                </Label>
              </div>
            </div>

            {/* Permissions */}
            <div className="space-y-2">
              <h4 className="font-medium">Permissions</h4>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {Object.entries(permissionsByCategory).map(([category, perms]) => (
                  <div key={category} className="space-y-2">
                    <h5 className="font-medium text-sm text-muted-foreground">{category}</h5>
                    <div className="space-y-2 pl-4 border-l-2">
                      {perms.map((perm) => (
                        <div
                          key={perm.key}
                          className="flex items-start space-x-3 p-2 rounded hover:bg-accent/50"
                        >
                          <Checkbox
                            id={`new-perm-${perm.key}`}
                            checked={selectedPermissions.has(perm.key)}
                            onCheckedChange={() => togglePermission(perm.key)}
                          />
                          <div className="flex-1">
                            <Label
                              htmlFor={`new-perm-${perm.key}`}
                              className="cursor-pointer font-medium text-sm"
                            >
                              {perm.name}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              {perm.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCreateRoleDialog(false);
                setRoleFormData({
                  name: '',
                  description: '',
                  color: '#99AAB5',
                  hoist: false,
                  mentionable: false,
                });
                setSelectedPermissions(new Set());
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleCreateRole} disabled={!roleFormData.name.trim()}>
              Créer le Rôle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de suppression de rôle */}
      {deleteRoleDialog && (
        <Dialog open={!!deleteRoleDialog} onOpenChange={() => setDeleteRoleDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Supprimer le Rôle</DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir supprimer le rôle "{deleteRoleDialog.name}" ?
                Les utilisateurs avec ce rôle le perdront.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteRoleDialog(null)}>
                Annuler
              </Button>
              <Button variant="destructive" onClick={() => handleDeleteRole(deleteRoleDialog)}>
                Supprimer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}