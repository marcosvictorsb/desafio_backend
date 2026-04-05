import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create.product.dto';
import { UpdateProductDto } from './dto/update.product.dto';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  findAll(): Promise<Product[]> {
    return this.repo.find();
  }

  findAllActive(): Promise<Product[]> {
    return this.repo.find({ where: { is_active: true } });
  }

  findById(id: number): Promise<Product | null> {
    return this.repo.findOneBy({ id });
  }

  findActiveById(id: number): Promise<Product | null> {
    return this.repo.findOneBy({ id, is_active: true });
  }

  create(dto: CreateProductDto): Promise<Product> {
    const product = this.repo.create(dto);
    return this.repo.save(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product | null> {
    await this.repo.update(id, dto);
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    await this.repo.update(id, { is_active: false });
  }

  async activate(id: number): Promise<Product | null> {
    await this.repo.update(id, { is_active: true });
    return this.findById(id);
  }

  save(product: Product): Promise<Product> {
    return this.repo.save(product);
  }
}