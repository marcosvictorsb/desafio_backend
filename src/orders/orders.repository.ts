import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
  ) {}

  findAll(): Promise<Order[]> {
    return this.repo.find({ relations: ['itens', 'itens.product'] });
  }

  findById(id: string): Promise<Order | null> {
    return this.repo.findOne({ where: { id }, relations: ['itens', 'itens.product'] });
  }

  save(order: Order): Promise<Order> {
    return this.repo.save(order);
  }

  create(): Order {
    return this.repo.create();
  }
}