import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { OrdersRepository } from './orders.repository';
import { ProductsRepository } from '../products/products.repository';
import { CreateOrderDto } from './dto/create.order.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order.item.entity';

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
      const product = await this.productsRepository.findById(Number(item.id_product));
      if (!product) {
        this.logger.log(`Product ${item.id_product} not found`, OrdersService.name);
        throw new NotFoundException(`Produto ${item.id_product} não encontrado.`);
      }
      if (product.stock < item.amount) {
        this.logger.log(`Insufficient stock for product ${product.name}`, OrdersService.name);
        throw new BadRequestException(
          `Estoque insuficiente para o produto "${product.name}". ` +
          `Disponível: ${product.stock}, solicitado: ${item.amount}.`,
        );
      }

      const subtotal = Number(product.price) * item.amount;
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

    for (const item of dto.products) {
      const product = await this.productsRepository.findById(Number(item.id_product));
      if (product) {
        this.logger.log(`Updating stock for product ${product.id}: current stock ${product.stock}, reducing by ${item.amount}`, OrdersService.name);
        product.stock -= item.amount;
        await this.productsRepository.save(product);
      }
    }

    this.logger.log(`Order ${saved.id} created successfully`, OrdersService.name);

    return saved;
  }
}