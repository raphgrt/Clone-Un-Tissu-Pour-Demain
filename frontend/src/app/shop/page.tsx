'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Filter,
  Shirt,
  Heart,
  Star,
  ArrowLeft,
  Home,
  Eye,
  Sparkles,
  Tag,
  Clock,
  CheckCircle2,
  Package
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'haut' | 'bas' | 'robe' | 'accessoire' | 'chaussure';
  size: string;
  brand?: string;
  condition: 'neuf' | 'excellent' | 'tres-bon' | 'bon';
  color: string;
  material?: string;
  sold: boolean;
  featured: boolean;
  addedAt: string;
}

// Produits d'exemple
const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Veste en Jean Vintage',
    description: 'Veste en jean vintage des années 90, parfaitement conservée avec des détails uniques',
    price: 45,
    image: '/api/placeholder/600/800',
    category: 'haut',
    size: 'M',
    brand: 'Levi\'s',
    condition: 'excellent',
    color: '#4A90E2',
    material: 'Denim 100% coton',
    sold: false,
    featured: true,
    addedAt: '2025-10-15',
  },
  {
    id: 2,
    name: 'Robe d\'Été Fleurie',
    description: 'Robe légère à motifs floraux, parfaite pour l\'été',
    price: 35,
    image: '/api/placeholder/600/800',
    category: 'robe',
    size: 'S',
    brand: 'Zara',
    condition: 'tres-bon',
    color: '#FFB6C1',
    material: 'Coton et lin',
    sold: false,
    featured: true,
    addedAt: '2025-10-14',
  },
  {
    id: 3,
    name: 'Pull Laine Mérinos',
    description: 'Pull doux en laine mérinos, idéal pour l\'hiver',
    price: 55,
    image: '/api/placeholder/600/800',
    category: 'haut',
    size: 'L',
    brand: 'Uniqlo',
    condition: 'neuf',
    color: '#8B4513',
    material: 'Laine mérinos',
    sold: false,
    featured: false,
    addedAt: '2025-10-13',
  },
  {
    id: 4,
    name: 'Jean Slim Noir',
    description: 'Jean slim noir en excellent état, coupe moderne',
    price: 40,
    image: '/api/placeholder/600/800',
    category: 'bas',
    size: '32',
    brand: 'H&M',
    condition: 'excellent',
    color: '#000000',
    material: 'Denim stretch',
    sold: true,
    featured: false,
    addedAt: '2025-10-10',
  },
  {
    id: 5,
    name: 'Sac à Main Cuir',
    description: 'Sac à main en cuir véritable, intemporel et élégant',
    price: 65,
    image: '/api/placeholder/600/800',
    category: 'accessoire',
    size: 'Unique',
    brand: 'Mango',
    condition: 'tres-bon',
    color: '#D2691E',
    material: 'Cuir véritable',
    sold: false,
    featured: true,
    addedAt: '2025-10-12',
  },
  {
    id: 6,
    name: 'Chemise Lin Blanc',
    description: 'Chemise en lin blanc, respirante et confortable',
    price: 30,
    image: '/api/placeholder/600/800',
    category: 'haut',
    size: 'M',
    brand: 'Massimo Dutti',
    condition: 'excellent',
    color: '#FFFFFF',
    material: 'Lin 100%',
    sold: false,
    featured: false,
    addedAt: '2025-10-11',
  },
];

const CONDITION_LABELS = {
  'neuf': { label: 'Neuf', color: 'bg-green-500' },
  'excellent': { label: 'Excellent état', color: 'bg-blue-500' },
  'tres-bon': { label: 'Très bon état', color: 'bg-sky-500' },
  'bon': { label: 'Bon état', color: 'bg-amber-500' },
};

const CATEGORY_LABELS = {
  'haut': 'Hauts',
  'bas': 'Bas',
  'robe': 'Robes',
  'accessoire': 'Accessoires',
  'chaussure': 'Chaussures',
};

export default function ShopPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showSold, setShowSold] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<number[]>([]);

  const filteredProducts = MOCK_PRODUCTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesSold = showSold || !product.sold;
    return matchesSearch && matchesCategory && matchesSold;
  });

  const availableProducts = filteredProducts.filter(p => !p.sold);
  const featuredProducts = availableProducts.filter(p => p.featured);

  const addToCart = (productId: number) => {
    const product = MOCK_PRODUCTS.find(p => p.id === productId);
    if (product?.sold) {
      toast.error('Ce produit a déjà été vendu');
      return;
    }
    if (cart.includes(productId)) {
      toast.error('Ce produit est déjà dans votre panier');
      return;
    }
    setCart([...cart, productId]);
    toast.success('Produit ajouté au panier !');
  };

  const openProductDetails = (product: Product) => {
    setSelectedProduct(product);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white dark:bg-gray-950 sticky top-0 z-50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Home className="h-5 w-5" />
              <span className="font-semibold hidden sm:inline">Accueil</span>
            </Link>

            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-sky-600" />
              <span className="hidden sm:inline">Boutique Unique</span>
              <span className="sm:hidden">Shop</span>
            </h1>

            <Button className="bg-sky-600 hover:bg-sky-700 relative">
              <ShoppingCart className="h-5 w-5 mr-2" />
              <span className="hidden sm:inline">Panier</span>
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-red-500">
                  {cart.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto py-8 px-4 max-w-7xl">
        {/* Hero Section */}
        <Card className="mb-8 border-2 shadow-lg bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-950 dark:to-blue-950">
          <CardContent className="pt-8 pb-8">
            <div className="text-center">
              <Badge className="mb-4 bg-sky-600 hover:bg-sky-700 text-base px-4 py-2">
                <Sparkles className="h-4 w-4 mr-2" />
                Vêtements Uniques
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Chaque Pièce Est Unique
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Des vêtements de seconde main soigneusement sélectionnés.
                Une fois vendus, ils ne reviendront jamais !
              </p>
              <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-sky-600" />
                  <span>Stock : 1 par article</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Vêtements vérifiés</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <span>Nouveautés régulières</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Barre de recherche et filtres */}
        <Card className="mb-8 border-2 shadow-md">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un vêtement, une marque..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-11 h-11 border-2 focus:border-sky-500"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-[220px] h-11 border-2">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Catégorie" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant={showSold ? "default" : "outline"}
                onClick={() => setShowSold(!showSold)}
                className="h-11"
              >
                {showSold ? 'Masquer vendus' : 'Voir vendus'}
              </Button>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>{availableProducts.length} article{availableProducts.length > 1 ? 's' : ''} disponible{availableProducts.length > 1 ? 's' : ''}</span>
              <span>Mis à jour quotidiennement</span>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all" className="text-base">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Tous ({availableProducts.length})
            </TabsTrigger>
            <TabsTrigger value="featured" className="text-base">
              <Star className="h-4 w-4 mr-2" />
              Coups de cœur ({featuredProducts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            {filteredProducts.length === 0 ? (
              <Card className="border-2 border-dashed">
                <CardContent className="pt-12 pb-12 text-center">
                  <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg text-muted-foreground">
                    Aucun produit trouvé
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                    onViewDetails={openProductDetails}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="featured" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                  onViewDetails={openProductDetails}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialog de détails du produit */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedProduct.name}</DialogTitle>
                <DialogDescription>
                  {selectedProduct.brand && `${selectedProduct.brand} • `}
                  Ajouté le {new Date(selectedProduct.addedAt).toLocaleDateString('fr-FR')}
                </DialogDescription>
              </DialogHeader>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950" />
                  <Shirt className="absolute inset-0 m-auto h-32 w-32 text-sky-300 dark:text-sky-700" />

                  {selectedProduct.sold && (
                    <Badge className="absolute top-4 right-4 bg-red-500 text-white">
                      Vendu
                    </Badge>
                  )}
                  {selectedProduct.featured && !selectedProduct.sold && (
                    <Badge className="absolute top-4 right-4 bg-amber-500">
                      <Star className="h-3 w-3 mr-1" />
                      Coup de cœur
                    </Badge>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="text-3xl font-bold text-sky-600 mb-2">
                      {selectedProduct.price}€
                    </div>
                    <Badge className={CONDITION_LABELS[selectedProduct.condition].color}>
                      {CONDITION_LABELS[selectedProduct.condition].label}
                    </Badge>
                  </div>

                  <p className="text-muted-foreground">{selectedProduct.description}</p>

                  <div className="space-y-2 pt-4 border-t">
                    <DetailRow label="Taille" value={selectedProduct.size} />
                    <DetailRow label="Couleur" value={selectedProduct.color} 
                      extra={<div className="w-4 h-4 rounded-full border" style={{ backgroundColor: selectedProduct.color }} />} 
                    />
                    {selectedProduct.material && <DetailRow label="Matière" value={selectedProduct.material} />}
                    {selectedProduct.brand && <DetailRow label="Marque" value={selectedProduct.brand} />}
                    <DetailRow label="Catégorie" value={CATEGORY_LABELS[selectedProduct.category]} />
                    <DetailRow label="Stock" value="1 unité" />
                  </div>

                  {!selectedProduct.sold && (
                    <Button
                      className="w-full bg-sky-600 hover:bg-sky-700 h-12 text-base mt-4"
                      onClick={() => {
                        addToCart(selectedProduct.id);
                        setSelectedProduct(null);
                      }}
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Ajouter au panier
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Composant ProductCard
function ProductCard({
  product,
  onAddToCart,
  onViewDetails
}: {
  product: Product;
  onAddToCart: (id: number) => void;
  onViewDetails: (product: Product) => void;
}) {
  return (
    <Card className={`group overflow-hidden border-2 hover:shadow-xl transition-all duration-300 ${product.sold ? 'opacity-60' : 'hover:scale-105'}`}>
      <div className="relative aspect-[3/4] bg-muted overflow-hidden cursor-pointer" onClick={() => onViewDetails(product)}>
        <div className="absolute inset-0 bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950" />
        <Shirt className="absolute inset-0 m-auto h-24 w-24 text-sky-300 dark:text-sky-700" />

        {product.sold && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge className="bg-red-500 text-white text-lg px-4 py-2">
              VENDU
            </Badge>
          </div>
        )}

        {product.featured && !product.sold && (
          <Badge className="absolute top-4 right-4 bg-amber-500 hover:bg-amber-600">
            <Star className="h-3 w-3 mr-1" />
            Coup de cœur
          </Badge>
        )}

        <Badge className={`absolute top-4 left-4 ${CONDITION_LABELS[product.condition].color}`}>
          {CONDITION_LABELS[product.condition].label}
        </Badge>
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base line-clamp-2 flex-1">{product.name}</CardTitle>
        </div>
        {product.brand && (
          <CardDescription className="text-xs">{product.brand}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-sky-600">{product.price}€</span>
          <Badge variant="outline" className="text-xs">
            Taille {product.size}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div
            className="w-3 h-3 rounded-full border"
            style={{ backgroundColor: product.color }}
            title={product.color}
          />
          <span className="truncate">{CATEGORY_LABELS[product.category]}</span>
          <Badge variant="secondary" className="text-xs ml-auto">
            <Package className="h-3 w-3 mr-1" />
            Unique
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-0">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => onViewDetails(product)}
        >
          <Eye className="h-4 w-4 mr-2" />
          Détails
        </Button>

        {!product.sold && (
          <Button
            className="flex-1 bg-sky-600 hover:bg-sky-700"
            onClick={() => onAddToCart(product.id)}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Acheter
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

// Composant pour les détails
function DetailRow({ label, value, extra }: { label: string; value: string; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{value}</span>
        {extra}
      </div>
    </div>
  );
}
