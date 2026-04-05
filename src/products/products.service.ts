import { Injectable, NotFoundException } from '@nestjs/common';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { ProductsRepository } from './products.repository';
import { CreateProductDto } from './dto/create.product.dto';
import { UpdateProductDto } from './dto/update.product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly logger: AppLoggerService,
  ) {}

  findAll(): Promise<Product[]> {
    this.logger.log('Listing products', ProductsService.name);
    return this.productsRepository.findAllActive();
  }

  async findOne(id: number): Promise<Product> {
    this.logger.log(`Fetching product ${id}`, ProductsService.name);
    const product = await this.productsRepository.findActiveById(id);
    if (!product) {
      throw new NotFoundException(`Produto com id ${id} não encontrado.`);
    }
    return product;
  }

  create(dto: CreateProductDto): Promise<Product> {
    this.logger.log(`Creating product ${dto.name}`, ProductsService.name);
    return this.productsRepository.create(dto);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    this.logger.log(`Updating product ${id}`, ProductsService.name);
    await this.findOne(id); // garante que existe
    const updated = await this.productsRepository.update(id, dto);
    return updated!;
  }

  async remove(id: number): Promise<void> {
    this.logger.log(`Deactivating product ${id}`, ProductsService.name);
    await this.findOne(id); // garante que existe
    await this.productsRepository.delete(id);
  }

  async activate(id: number): Promise<Product> {
    this.logger.log(`Activating product ${id}`, ProductsService.name);

    const product = await this.productsRepository.findById(id);
    if (!product) {
      this.logger.log(`Product ${id} not found for activation`, ProductsService.name);
      throw new NotFoundException(`Produto com id ${id} não encontrado.`);
    }

    if (product.is_active) {
      this.logger.log(`Product ${id} is already active`, ProductsService.name);
      return product;
    }
    
    const activated = await this.productsRepository.activate(id);
    this.logger.log(`Product ${id} activated`, ProductsService.name);
    return activated!;
  }
}