import { apiClient } from '../api-client';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image?: string;
  images: string[];
  category: string;
  size: string;
  brand?: string;
  condition: string;
  color: string;
  material?: string;
  sold: boolean;
  soldAt?: string;
  featured: boolean;
  isActive: boolean;
  isCreatedByAssociation: boolean;
  isRestored: boolean;
  materialOrigin?: string;
  originalCondition?: string;
  restorationNotes?: string;
  creatorName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  image?: string;
  images?: string[];
  category: string;
  size: string;
  brand?: string;
  condition: string;
  color: string;
  material?: string;
  featured?: boolean;
  isActive?: boolean;
  isCreatedByAssociation?: boolean;
  isRestored?: boolean;
  materialOrigin?: string;
  originalCondition?: string;
  restorationNotes?: string;
  creatorName?: string;
}

export interface UpdateProductDto extends Partial<CreateProductDto> {
  sold?: boolean;
  soldAt?: string;
}

export interface ProductStats {
  total: number;
  available: number;
  sold: number;
  featured: number;
  createdByAssociation: number;
  restored: number;
}

export interface ProductFilters {
  category?: string;
  featured?: boolean;
  sold?: boolean;
  isActive?: boolean;
  includeSold?: boolean;
  isCreatedByAssociation?: boolean;
  isRestored?: boolean;
}

class ProductsService {
  /**
   * Récupérer tous les produits publics
   */
  async getPublic(filters?: ProductFilters): Promise<Product[]> {
    const params = new URLSearchParams();
    
    if (filters?.category) params.append('category', filters.category);
    if (filters?.featured !== undefined) params.append('featured', String(filters.featured));
    if (filters?.includeSold !== undefined) params.append('includeSold', String(filters.includeSold));
    if (filters?.isCreatedByAssociation !== undefined) 
      params.append('isCreatedByAssociation', String(filters.isCreatedByAssociation));
    if (filters?.isRestored !== undefined) 
      params.append('isRestored', String(filters.isRestored));

    const query = params.toString();
    const endpoint = query ? `/products/public?${query}` : '/products/public';
    
    return apiClient.get<Product[]>(endpoint);
  }

  /**
   * Récupérer un produit public par ID
   */
  async getOnePublic(id: number): Promise<Product> {
    return apiClient.get<Product>(`/products/public/${id}`);
  }

  /**
   * Récupérer tous les produits (admin)
   */
  async getAll(filters?: ProductFilters): Promise<Product[]> {
    const params = new URLSearchParams();
    
    if (filters?.category) params.append('category', filters.category);
    if (filters?.featured !== undefined) params.append('featured', String(filters.featured));
    if (filters?.sold !== undefined) params.append('sold', String(filters.sold));
    if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters?.isCreatedByAssociation !== undefined) 
      params.append('isCreatedByAssociation', String(filters.isCreatedByAssociation));
    if (filters?.isRestored !== undefined) 
      params.append('isRestored', String(filters.isRestored));

    const query = params.toString();
    const endpoint = query ? `/products?${query}` : '/products';
    
    return apiClient.get<Product[]>(endpoint, true);
  }

  /**
   * Récupérer un produit par ID (admin)
   */
  async getOne(id: number): Promise<Product> {
    return apiClient.get<Product>(`/products/${id}`, true);
  }

  /**
   * Créer un produit
   */
  async create(data: CreateProductDto): Promise<Product> {
    return apiClient.post<Product>('/products', data, true);
  }

  /**
   * Mettre à jour un produit
   */
  async update(id: number, data: UpdateProductDto): Promise<Product> {
    return apiClient.patch<Product>(`/products/${id}`, data, true);
  }

  /**
   * Marquer un produit comme vendu
   */
  async markAsSold(id: number): Promise<Product> {
    return apiClient.patch<Product>(`/products/${id}/sold`, {}, true);
  }

  /**
   * Supprimer un produit
   */
  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`/products/${id}`, true);
  }

  /**
   * Obtenir les statistiques
   */
  async getStats(): Promise<ProductStats> {
    return apiClient.get<ProductStats>('/products/stats', true);
  }
}

export const productsService = new ProductsService();
