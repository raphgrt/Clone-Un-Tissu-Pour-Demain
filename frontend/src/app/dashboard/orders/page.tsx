'use client';
// ! Mock data !

import { useState } from 'react';
import { Package, Truck, CheckCircle, XCircle, Clock, Euro } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PermissionGuard } from '@/components/PermissionGuard';
import { Permission } from '@/types';

// ! Mock data !
const MOCK_ORDERS = [
  {
    id: 1,
    orderNumber: 'CMD-2025-001',
    status: 'PAID',
    buyerName: 'Sophie Martin',
    buyerEmail: 'sophie@example.com',
    totalAmount: 45.00,
    shippingAddress: '12 rue de la Paix',
    shippingCity: 'Paris',
    shippingZip: '75001',
    phone: '0612345678',
    createdAt: '2025-10-15T10:30:00',
    paidAt: '2025-10-15T10:35:00',
    items: [
      {
        id: 1,
        productName: 'Robe vintage en soie',
        price: 45.00,
        quantity: 1,
      },
    ],
  },
  {
    id: 2,
    orderNumber: 'CMD-2025-002',
    status: 'SHIPPED',
    buyerName: 'Lucas Dubois',
    buyerEmail: 'lucas@example.com',
    totalAmount: 28.00,
    shippingAddress: '45 avenue de la République',
    shippingCity: 'Lyon',
    shippingZip: '69001',
    phone: '0687654321',
    createdAt: '2025-10-16T14:20:00',
    paidAt: '2025-10-16T14:25:00',
    shippedAt: '2025-10-17T09:00:00',
    items: [
      {
        id: 2,
        productName: 'T-shirt upcyclé patchwork',
        price: 28.00,
        quantity: 1,
      },
    ],
  },
  {
    id: 3,
    orderNumber: 'CMD-2025-003',
    status: 'PENDING',
    buyerName: 'Emma Lefevre',
    buyerEmail: 'emma@example.com',
    totalAmount: 35.00,
    shippingAddress: '8 boulevard Victor Hugo',
    shippingCity: 'Marseille',
    shippingZip: '13001',
    phone: '0623456789',
    createdAt: '2025-10-17T11:15:00',
    items: [
      {
        id: 3,
        productName: 'Jean restauré vintage',
        price: 35.00,
        quantity: 1,
      },
    ],
  },
];

const ORDER_STATUSES = [
  { value: 'PENDING', label: 'En attente', color: 'bg-amber-500', icon: Clock },
  { value: 'PAID', label: 'Payée', color: 'bg-green-500', icon: CheckCircle },
  { value: 'PROCESSING', label: 'En traitement', color: 'bg-blue-500', icon: Package },
  { value: 'SHIPPED', label: 'Expédiée', color: 'bg-sky-500', icon: Truck },
  { value: 'DELIVERED', label: 'Livrée', color: 'bg-emerald-500', icon: CheckCircle },
  { value: 'CANCELLED', label: 'Annulée', color: 'bg-red-500', icon: XCircle },
  { value: 'REFUNDED', label: 'Remboursée', color: 'bg-gray-500', icon: Euro },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<typeof MOCK_ORDERS[0] | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const getStatusInfo = (status: string) => {
    return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[0];
  };

  const handleUpdateStatus = (orderId: number, newStatus: string) => {
    // TODO: Appel API pour mettre à jour le statut
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const openOrderDetails = (order: typeof MOCK_ORDERS[0]) => {
    setSelectedOrder(order);
    setIsDetailDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'PENDING').length,
    paid: orders.filter(o => o.status === 'PAID').length,
    shipped: orders.filter(o => o.status === 'SHIPPED').length,
    delivered: orders.filter(o => o.status === 'DELIVERED').length,
    totalRevenue: orders
      .filter(o => o.status !== 'CANCELLED' && o.status !== 'REFUNDED')
      .reduce((sum, order) => sum + order.totalAmount, 0),
  };

  return (
    <PermissionGuard permission={Permission.VIEW_SHOP_ORDERS}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestion des commandes</h1>
            <p className="text-muted-foreground">
              Suivez et gérez les commandes de la boutique
            </p>
          </div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total commandes</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.pending} en attente
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payées</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.paid}</div>
                <p className="text-xs text-muted-foreground">
                  À traiter
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expédiées</CardTitle>
                <Truck className="h-4 w-4 text-sky-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.shipped}</div>
                <p className="text-xs text-muted-foreground">
                  En livraison
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Chiffre d'affaires</CardTitle>
                <Euro className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRevenue.toFixed(2)} €</div>
                <p className="text-xs text-muted-foreground">
                  {stats.delivered} livrées
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Orders list */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des commandes</CardTitle>
              <CardDescription>
                Commandes passées sur la boutique
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusInfo = getStatusInfo(order.status);
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                      onClick={() => openOrderDetails(order)}
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{order.orderNumber}</h3>
                          <Badge className={statusInfo.color}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusInfo.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Client: {order.buyerName} • {order.buyerEmail}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="font-medium">{order.totalAmount.toFixed(2)} €</span>
                          <span>{order.items.length} article(s)</span>
                          <span className="text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div 
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleUpdateStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ORDER_STATUSES.map((status) => (
                              <SelectItem key={status.value} value={status.value}>
                                {status.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Details Dialog */}
        {selectedOrder && (
          <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Détails de la commande {selectedOrder.orderNumber}</DialogTitle>
                <DialogDescription>
                  Informations complètes de la commande
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Status */}
                <div>
                  <h4 className="font-medium mb-2">Statut</h4>
                  <Badge className={getStatusInfo(selectedOrder.status).color}>
                    {getStatusInfo(selectedOrder.status).label}
                  </Badge>
                </div>

                {/* Customer Info */}
                <div>
                  <h4 className="font-medium mb-2">Client</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Nom :</span> {selectedOrder.buyerName}</p>
                    <p><span className="font-medium">Email :</span> {selectedOrder.buyerEmail}</p>
                    <p><span className="font-medium">Téléphone :</span> {selectedOrder.phone}</p>
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h4 className="font-medium mb-2">Adresse de livraison</h4>
                  <div className="text-sm">
                    <p>{selectedOrder.shippingAddress}</p>
                    <p>{selectedOrder.shippingZip} {selectedOrder.shippingCity}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h4 className="font-medium mb-2">Articles</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-muted rounded">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">Quantité: {item.quantity}</p>
                        </div>
                        <p className="font-medium">{item.price.toFixed(2)} €</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <span className="font-medium">Total</span>
                    <span className="text-2xl font-bold">{selectedOrder.totalAmount.toFixed(2)} €</span>
                  </div>
                </div>

                {/* Dates */}
                <div>
                  <h4 className="font-medium mb-2">Chronologie</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Créée le :</span> {formatDate(selectedOrder.createdAt)}</p>
                    {selectedOrder.paidAt && (
                      <p><span className="font-medium">Payée le :</span> {formatDate(selectedOrder.paidAt)}</p>
                    )}
                    {selectedOrder.shippedAt && (
                      <p><span className="font-medium">Expédiée le :</span> {formatDate(selectedOrder.shippedAt)}</p>
                    )}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                  Fermer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </DashboardLayout>
    </PermissionGuard>
  );
}
