import { apiClient } from '../api-client';
import { Product } from './products';

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  buyerName: string;
  buyerEmail: string;
  phone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
  shippingCountry: string;
  notes?: string;
  totalAmount: number;
  buyerId?: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface CreateOrderItemDto {
  productId: number;
  quantity: number;
  price: number;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
  buyerName: string;
  buyerEmail: string;
  phone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
  shippingCountry?: string;
  notes?: string;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
}

export interface OrderStats {
  total: number;
  pending: number;
  paid: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalRevenue: number;
}

export interface OrderFilters {
  status?: string;
  buyerId?: number;
}

class OrdersService {
  /**
   * Créer une commande (public)
   */
  async create(data: CreateOrderDto): Promise<Order> {
    return apiClient.post<Order>('/orders', data);
  }

  /**
   * Récupérer toutes les commandes (admin)
   */
  async getAll(filters?: OrderFilters): Promise<Order[]> {
    const params = new URLSearchParams();
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.buyerId) params.append('buyerId', String(filters.buyerId));

    const query = params.toString();
    const endpoint = query ? `/orders?${query}` : '/orders';
    
    return apiClient.get<Order[]>(endpoint, true);
  }

  /**
   * Récupérer une commande par ID (admin)
   */
  async getOne(id: number): Promise<Order> {
    return apiClient.get<Order>(`/orders/${id}`, true);
  }

  /**
   * Récupérer une commande par numéro (public tracking)
   */
  async getByOrderNumber(orderNumber: string): Promise<Order> {
    return apiClient.get<Order>(`/orders/number/${orderNumber}`);
  }

  /**
   * Récupérer mes commandes (authentifié)
   */
  async getMyOrders(): Promise<Order[]> {
    return apiClient.get<Order[]>('/orders/my', true);
  }

  /**
   * Mettre à jour le statut (admin)
   */
  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    return apiClient.patch<Order>(`/orders/${id}/status`, { status }, true);
  }

  /**
   * Annuler une commande (admin)
   */
  async cancel(id: number): Promise<Order> {
    return apiClient.delete<Order>(`/orders/${id}`, true);
  }

  /**
   * Obtenir les statistiques (admin)
   */
  async getStats(): Promise<OrderStats> {
    return apiClient.get<OrderStats>('/orders/stats', true);
  }
}

export const ordersService = new OrdersService();
