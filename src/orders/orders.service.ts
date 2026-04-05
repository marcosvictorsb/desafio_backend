import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { OrdersRepository } from './orders.repository';
import { ProductsRepository } from '../products/products.repository';
import { CreateOrderDto } from './dto/create.order.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order.item.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly logger: AppLoggerService,
  ) {}

  findAll(): Promise<Order[]> {
    this.logger.log('Listing orders', OrdersService.name);
    return this.ordersRepository.findAll();
  }

  async findOne(id: number): Promise<Order> {
    this.logger.log(`Fetching order ${id}`, OrdersService.name);
    const order = await this.ordersRepository.findById(id);
    if (!order) {
      this.logger.log(`Order ${id} not found`, OrdersService.name);
      throw new NotFoundException(`Pedido ${id} não encontrado.`);
    }
    return order;
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    this.logger.log(`Creating order with ${dto.products?.length ?? 0} items`, OrdersService.name);

    if (!Array.isArray(dto.products) || dto.products.length === 0) {
      this.logger.log('Invalid products array in order creation', OrdersService.name);
      throw new BadRequestException('O campo "products" deve ser um array com ao menos 1 item.');
    }

    let total = 0;
    const itens: Partial<OrderItem>[] = [];

    for (const item of dto.products) {
      const product = await this.productsRepository.findActiveById(Number(item.id_product));
      if (!product) {
        this.logger.log(`Product ${item.id_product} not found or inactive`, OrdersService.name);
        throw new NotFoundException(`Produto ${item.id_product} não encontrado ou inativo.`);
      }

      this.ensureSufficientStock(product, item.amount);

      const subtotal = Number(product.price) * Number(item.amount);
      total += subtotal;

      itens.push({
        product,
        amount: item.amount,
        unit_price: product.price,
      });
    }

    const order = this.ordersRepository.create();
    order.items = itens as OrderItem[];
    order.total_order = total;
    order.status = OrderStatus.PENDING;

    const saved = await this.ordersRepository.save(order);

    this.logger.log(`Order ${saved.id} created successfully`, OrdersService.name);

    return saved;
  }

  async complete(id: number): Promise<Order> {
    this.logger.log(`Completing order ${id}`, OrdersService.name);

    const order = await this.getPendingOrderOrFail(id, OrderStatus.COMPLETED);

    for (const item of order.items) {
      const product = await this.productsRepository.findActiveById(item.product.id);

      if (!product) {
        this.logger.log(`Product ${item.product.id} not found or inactive during order completion`, OrdersService.name);
        throw new NotFoundException(`Produto ${item.product.id} não encontrado ou inativo.`);
      }

      this.ensureSufficientStock(product, item.amount);
      this.logger.log(
        `Updating stock for product ${product.id}: current stock ${product.stock}, reducing by ${item.amount}`,
        OrdersService.name,
      );
      product.stock -= item.amount;
      await this.productsRepository.save(product);
    }

    order.status = OrderStatus.COMPLETED;
    const completedOrder = await this.ordersRepository.save(order);

    this.logger.log(`Order ${id} completed successfully`, OrdersService.name);

    return completedOrder;
  }

  async cancel(id: number): Promise<Order> {
    this.logger.log(`Cancelling order ${id}`, OrdersService.name);

    const order = await this.getPendingOrderOrFail(id, OrderStatus.CANCELLED);
    order.status = OrderStatus.CANCELLED;

    const cancelledOrder = await this.ordersRepository.save(order);

    this.logger.log(`Order ${id} cancelled successfully`, OrdersService.name);

    return cancelledOrder;
  }

  private async getPendingOrderOrFail(id: number, targetStatus: OrderStatus): Promise<Order> {
    this.logger.log(`Fetching order ${id} for status transition to ${targetStatus}`, OrdersService.name);
    const order = await this.ordersRepository.findById(id);

    if (!order) {
      this.logger.log(`Order ${id} not found`, OrdersService.name);
      throw new NotFoundException(`Pedido ${id} não encontrado.`);
    }

    if (order.status !== OrderStatus.PENDING) {
      this.logger.log(
        `Invalid status transition for order ${id}: ${order.status} -> ${targetStatus}`,
        OrdersService.name,
      );
      throw new BadRequestException(
        `Somente pedidos com status pendente podem ser alterados para cancelado".`,
      );
    }

    return order;
  }

  private ensureSufficientStock(product: Product, requestedAmount: number): void {
    if (product.stock < requestedAmount) {
      this.logger.log(`Insufficient stock for product ${product.name}`, OrdersService.name);
      throw new BadRequestException(
        `Estoque insuficiente para o produto "${product.name}". ` +
        `Disponível: ${product.stock}, solicitado: ${requestedAmount}.`,
      );
    }
  }
}