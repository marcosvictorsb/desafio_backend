import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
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
  ) {}

  findAll(): Promise<Order[]> {
    return this.ordersRepository.findAll();
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.ordersRepository.findById(id);
    if (!order) throw new NotFoundException(`Pedido ${id} não encontrado.`);
    return order;
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    if (!Array.isArray(dto.products) || dto.products.length === 0) {
      throw new BadRequestException('O campo "products" deve ser um array com ao menos 1 item.');
    }

    let total = 0;
    const itens: Partial<OrderItem>[] = [];

    for (const item of dto.products) {
      const product = await this.productsRepository.findById(Number(item.id_product));
      if (!product) {
        throw new NotFoundException(`Produto ${item.id_product} não encontrado.`);
      }
      if (product.stock < item.amount) {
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
        product.stock -= item.amount;
        await this.productsRepository.save(product);
      }
    }

    return saved;
  }
}