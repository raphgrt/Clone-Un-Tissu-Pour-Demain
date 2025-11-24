import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/permissions/permissions.decorator';
import { Permission } from '../common/permissions/permissions.constants';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Créer une nouvelle commande (public)
   */
  @Post()
  create(@Body() createOrderDto: CreateOrderDto, @Req() req: any) {
    const userId = req.user?.id;
    return this.ordersService.create(createOrderDto, userId);
  }

  /**
   * Récupérer toutes les commandes (admin)
   */
  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.VIEW_SHOP_ORDERS)
  findAll(
    @Query('status') status?: string,
    @Query('buyerId') buyerId?: string,
  ) {
    return this.ordersService.findAll({
      status,
      buyerId: buyerId ? parseInt(buyerId, 10) : undefined,
    });
  }

  /**
   * Obtenir les statistiques des commandes (admin)
   */
  @Get('stats')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.VIEW_SHOP_ORDERS)
  getStats() {
    return this.ordersService.getStats();
  }

  /**
   * Récupérer mes commandes (utilisateur authentifié)
   */
  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMyOrders(@Req() req: any) {
    const userId = req.user?.id;
    return this.ordersService.findUserOrders(userId);
  }

  /**
   * Récupérer une commande par numéro (public avec le numéro)
   */
  @Get('number/:orderNumber')
  findByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByOrderNumber(orderNumber);
  }

  /**
   * Récupérer une commande par ID (admin)
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.VIEW_SHOP_ORDERS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  /**
   * Mettre à jour le statut d'une commande (admin)
   */
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.VIEW_SHOP_ORDERS)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, updateStatusDto);
  }

  /**
   * Annuler une commande (admin)
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.VIEW_SHOP_ORDERS)
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.cancel(id);
  }
}
