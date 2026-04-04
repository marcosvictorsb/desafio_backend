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
    return this.repo.find({ relations: ['items', 'items.product'] });
  }

  findById(id: number): Promise<Order | null> {
    return this.repo.findOne({ where: { id }, relations: ['items', 'items.product'] });
  }

  save(order: Order): Promise<Order> {
    return this.repo.save(order);
  }

  create(): Order {
    return this.repo.create();
  }
}