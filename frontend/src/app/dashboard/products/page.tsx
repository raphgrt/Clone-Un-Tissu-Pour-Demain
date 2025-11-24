'use client';
// ! Mock data !

import { useState } from 'react';
import { Plus, Edit, Trash2, ShoppingBag, Package, Sparkles } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PermissionGuard } from '@/components/PermissionGuard';
import { Permission } from '@/types';
import { usePermissions } from '@/hooks/usePermissions';

// ! Mock data !
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Robe vintage en soie',
    description: 'Magnifique robe vintage restaurée',
    price: 45.00,
    category: 'ROBE',
    size: 'M',
    color: 'Bleu ciel',
    condition: 'EXCELLENT',
    sold: false,
    featured: true,
    isCreatedByAssociation: false,
    isRestored: true,
    materialOrigin: 'Don',
    restorationNotes: 'Ourlet refait, boutons changés',
  },
  {
    id: 2,
    name: 'T-shirt upcyclé patchwork',
    description: 'T-shirt créé à partir de chutes de tissu',
    price: 28.00,
    category: 'HAUT',
    size: 'L',
    color: 'Multicolore',
    condition: 'NEUF',
    sold: false,
    featured: true,
    isCreatedByAssociation: true,
    materialOrigin: 'Chutes de tissu bio',
    creatorName: 'Marie',
  },
];

const CATEGORIES = [
  { value: 'HAUT', label: 'Haut' },
  { value: 'BAS', label: 'Bas' },
  { value: 'ROBE', label: 'Robe' },
  { value: 'ACCESSOIRE', label: 'Accessoire' },
  { value: 'CHAUSSURE', label: 'Chaussure' },
  { value: 'AUTRE', label: 'Autre' },
];

const CONDITIONS = [
  { value: 'NEUF', label: 'Neuf', color: 'bg-green-500' },
  { value: 'EXCELLENT', label: 'Excellent état', color: 'bg-blue-500' },
  { value: 'TRES_BON', label: 'Très bon état', color: 'bg-sky-500' },
  { value: 'BON', label: 'Bon état', color: 'bg-amber-500' },
];

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: string;
  size: string;
  brand: string;
  condition: string;
  color: string;
  material: string;
  featured: boolean;
  isCreatedByAssociation: boolean;
  isRestored: boolean;
  materialOrigin: string;
  originalCondition: string;
  restorationNotes: string;
  creatorName: string;
}

const initialFormData: ProductFormData = {
  name: '',
  description: '',
  price: 0,
  category: 'HAUT',
  size: '',
  brand: '',
  condition: 'BON',
  color: '',
  material: '',
  featured: false,
  isCreatedByAssociation: false,
  isRestored: false,
  materialOrigin: '',
  originalCondition: '',
  restorationNotes: '',
  creatorName: '',
};

export default function ProductsPage() {
  const { canManageShop, canCreateProducts } = usePermissions();
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<typeof MOCK_PRODUCTS[0] | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);

  const handleCreateProduct = () => {
    // TODO: Appel API pour créer le produit
    console.log('Create product:', formData);
    setIsCreateDialogOpen(false);
    setFormData(initialFormData);
  };

  const handleEditProduct = () => {
    // TODO: Appel API pour mettre à jour le produit
    console.log('Update product:', selectedProduct?.id, formData);
    setIsEditDialogOpen(false);
    setSelectedProduct(null);
    setFormData(initialFormData);
  };

  const handleDeleteProduct = (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      // TODO: Appel API pour supprimer
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const openEditDialog = (product: typeof MOCK_PRODUCTS[0]) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      size: product.size,
      brand: '',
      condition: product.condition,
      color: product.color,
      material: '',
      featured: product.featured,
      isCreatedByAssociation: product.isCreatedByAssociation || false,
      isRestored: product.isRestored || false,
      materialOrigin: product.materialOrigin || '',
      originalCondition: '',
      restorationNotes: product.restorationNotes || '',
      creatorName: product.creatorName || '',
    });
    setIsEditDialogOpen(true);
  };

  const getConditionColor = (condition: string) => {
    return CONDITIONS.find(c => c.value === condition)?.color || 'bg-gray-500';
  };

  return (
    <PermissionGuard permission={Permission.MANAGE_SHOP}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Gestion des produits</h1>
              <p className="text-muted-foreground">
                Gérez les vêtements uniques de la boutique
              </p>
            </div>
            {canCreateProducts() && (
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau produit
              </Button>
            )}
          </div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total produits</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{products.length}</div>
                <p className="text-xs text-muted-foreground">
                  {products.filter(p => !p.sold).length} disponibles
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Créations asso</CardTitle>
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {products.filter(p => p.isCreatedByAssociation).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Fait à partir de chutes
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Restaurations</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {products.filter(p => p.isRestored).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Vêtements restaurés
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Products list */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des produits</CardTitle>
              <CardDescription>
                Vêtements disponibles dans la boutique
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{product.name}</h3>
                        {product.featured && (
                          <Badge variant="secondary">
                            <Sparkles className="h-3 w-3 mr-1" />
                            Coup de cœur
                          </Badge>
                        )}
                        {product.isCreatedByAssociation && (
                          <Badge className="bg-green-500">Création asso</Badge>
                        )}
                        {product.isRestored && (
                          <Badge className="bg-blue-500">Restauré</Badge>
                        )}
                        {product.sold && (
                          <Badge variant="destructive">Vendu</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {product.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-medium">{product.price.toFixed(2)} €</span>
                        <span>Taille: {product.size}</span>
                        <span>
                          <Badge className={getConditionColor(product.condition)}>
                            {CONDITIONS.find(c => c.value === product.condition)?.label}
                          </Badge>
                        </span>
                        <span>Couleur: {product.color}</span>
                      </div>
                      {product.materialOrigin && (
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">Matériaux :</span> {product.materialOrigin}
                        </p>
                      )}
                      {product.restorationNotes && (
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">Notes :</span> {product.restorationNotes}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Product Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Créer un nouveau produit</DialogTitle>
              <DialogDescription>
                Ajoutez un vêtement unique à la boutique
              </DialogDescription>
            </DialogHeader>
            <ProductForm formData={formData} setFormData={setFormData} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleCreateProduct}>Créer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Product Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier le produit</DialogTitle>
              <DialogDescription>
                Modifiez les informations du vêtement
              </DialogDescription>
            </DialogHeader>
            <ProductForm formData={formData} setFormData={setFormData} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleEditProduct}>Enregistrer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </PermissionGuard>
  );
}

// Form component
function ProductForm({
  formData,
  setFormData,
}: {
  formData: ProductFormData;
  setFormData: (data: ProductFormData) => void;
}) {
  return (
    <div className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Nom du produit *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: Robe vintage en soie"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Décrivez le vêtement en détail..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Prix (€) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="category">Catégorie *</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData({ ...formData, category: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="size">Taille *</Label>
          <Input
            id="size"
            value={formData.size}
            onChange={(e) => setFormData({ ...formData, size: e.target.value })}
            placeholder="S, M, L, 38..."
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="color">Couleur *</Label>
          <Input
            id="color"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            placeholder="Bleu ciel"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="condition">État *</Label>
          <Select
            value={formData.condition}
            onValueChange={(value) => setFormData({ ...formData, condition: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((cond) => (
                <SelectItem key={cond.value} value={cond.value}>
                  {cond.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="brand">Marque</Label>
          <Input
            id="brand"
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            placeholder="Nom de la marque"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="material">Matière</Label>
          <Input
            id="material"
            value={formData.material}
            onChange={(e) => setFormData({ ...formData, material: e.target.value })}
            placeholder="Coton, lin, cuir..."
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="featured"
          checked={formData.featured}
          onCheckedChange={(checked) =>
            setFormData({ ...formData, featured: checked as boolean })
          }
        />
        <Label htmlFor="featured">Mettre en avant (coup de cœur)</Label>
      </div>

      <div className="border-t pt-4 space-y-4">
        <h4 className="font-medium">Spécifique à l'association</h4>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="isCreatedByAssociation"
            checked={formData.isCreatedByAssociation}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, isCreatedByAssociation: checked as boolean })
            }
          />
          <Label htmlFor="isCreatedByAssociation">
            Créé par l'association (à partir de chutes)
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="isRestored"
            checked={formData.isRestored}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, isRestored: checked as boolean })
            }
          />
          <Label htmlFor="isRestored">Vêtement restauré/réparé</Label>
        </div>

        {(formData.isCreatedByAssociation || formData.isRestored) && (
          <>
            <div className="grid gap-2">
              <Label htmlFor="materialOrigin">Origine des matériaux</Label>
              <Input
                id="materialOrigin"
                value={formData.materialOrigin}
                onChange={(e) =>
                  setFormData({ ...formData, materialOrigin: e.target.value })
                }
                placeholder="Chutes de tissu bio, don..."
              />
            </div>

            {formData.isRestored && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="originalCondition">État d'origine</Label>
                  <Input
                    id="originalCondition"
                    value={formData.originalCondition}
                    onChange={(e) =>
                      setFormData({ ...formData, originalCondition: e.target.value })
                    }
                    placeholder="Déchiré, taché..."
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="restorationNotes">Notes de restauration</Label>
                  <Textarea
                    id="restorationNotes"
                    value={formData.restorationNotes}
                    onChange={(e) =>
                      setFormData({ ...formData, restorationNotes: e.target.value })
                    }
                    placeholder="Ourlet refait, boutons changés..."
                    rows={2}
                  />
                </div>
              </>
            )}

            <div className="grid gap-2">
              <Label htmlFor="creatorName">Nom du créateur/restaurateur</Label>
              <Input
                id="creatorName"
                value={formData.creatorName}
                onChange={(e) =>
                  setFormData({ ...formData, creatorName: e.target.value })
                }
                placeholder="Prénom du membre"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
