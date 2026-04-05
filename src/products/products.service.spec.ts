import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { CreateProductDto } from './dto/create.product.dto';
import { UpdateProductDto } from './dto/update.product.dto';
import { Product } from './entities/product.entity';
import { ProductsRepository } from './products.repository';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;

  type RepositoryMock = {
    findAllActive: jest.Mock<Promise<Product[]>, []>;
    findById: jest.Mock<Promise<Product | null>, [number]>;
    findActiveById: jest.Mock<Promise<Product | null>, [number]>;
    create: jest.Mock<Promise<Product>, [CreateProductDto]>;
    update: jest.Mock<Promise<Product | null>, [number, UpdateProductDto]>;
    delete: jest.Mock<Promise<void>, [number]>;
    activate: jest.Mock<Promise<Product | null>, [number]>;
  };

  const mockProductsRepository: RepositoryMock = {
    findAllActive: jest.fn<Promise<Product[]>, []>(),
    findById: jest.fn<Promise<Product | null>, [number]>(),
    findActiveById: jest.fn<Promise<Product | null>, [number]>(),
    create: jest.fn<Promise<Product>, [CreateProductDto]>(),
    update: jest.fn<Promise<Product | null>, [number, UpdateProductDto]>(),
    delete: jest.fn<Promise<void>, [number]>(),
    activate: jest.fn<Promise<Product | null>, [number]>(),
  };

  type LoggerMock = {
    log: jest.Mock<void, [string, (string | undefined)?]>;
    warn: jest.Mock<void, [string, (string | undefined)?]>;
    error: jest.Mock<void, [string, (string | undefined)?, (string | undefined)?]>;
    debug: jest.Mock<void, [string, (string | undefined)?]>;
  };

  const mockLogger: LoggerMock = {
    log: jest.fn<void, [string, (string | undefined)?]>(),
    warn: jest.fn<void, [string, (string | undefined)?]>(),
    error: jest.fn<void, [string, (string | undefined)?, (string | undefined)?]>(),
    debug: jest.fn<void, [string, (string | undefined)?]>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ProductsRepository,
          useValue: mockProductsRepository,
        },
        {
          provide: AppLoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all products', async () => {
    const products: Product[] = [
      {
        id: 1,
        name: 'Mouse',
        category: 'Perifericos',
        description: 'Mouse sem fio',
        price: 99.9,
        stock: 10,
      },
    ];

    mockProductsRepository.findAllActive.mockResolvedValue(products);

    await expect(service.findAll()).resolves.toEqual(products);
    expect(mockProductsRepository.findAllActive).toHaveBeenCalledTimes(1);
    expect(mockLogger.log).toHaveBeenCalledWith('Listing products', ProductsService.name);
  });

  it('should return a product when found by id', async () => {
    const product: Product = {
      id: 1,
      name: 'Teclado',
      category: 'Perifericos',
      description: 'Mecanico',
      price: 199.9,
      stock: 5,
    };

    mockProductsRepository.findActiveById.mockResolvedValue(product);

    await expect(service.findOne(1)).resolves.toEqual(product);
    expect(mockProductsRepository.findActiveById).toHaveBeenCalledWith(1);
  });

  it('should throw NotFoundException when product does not exist', async () => {
    mockProductsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    expect(mockProductsRepository.findActiveById).toHaveBeenCalledWith(999);
  });

  it('should create a product', async () => {
    const dto: CreateProductDto = {
      name: 'Monitor',
      category: 'Perifericos',
      description: '24 polegadas',
      price: 899.9,
      stock: 7,
    };

    const created: Product = { id: 3, ...dto, description: dto.description ?? '' };

    mockProductsRepository.create.mockResolvedValue(created);

    await expect(service.create(dto)).resolves.toEqual(created);
    expect(mockProductsRepository.create).toHaveBeenCalledWith(dto);
    expect(mockLogger.log).toHaveBeenCalledWith(`Creating product ${dto.name}`, ProductsService.name);
  });

  it('should update a product when it exists', async () => {
    const existing: Product = {
      id: 2,
      name: 'Notebook',
      category: 'Informatica',
      description: '16GB RAM',
      price: 4500,
      stock: 3,
    };

    const dto: UpdateProductDto = { stock: 4 };
    const updated: Product = { ...existing, stock: 4 };

    mockProductsRepository.findActiveById.mockResolvedValue(existing);
    mockProductsRepository.update.mockResolvedValue(updated);

    await expect(service.update(2, dto)).resolves.toEqual(updated);
    expect(mockProductsRepository.findActiveById).toHaveBeenCalledWith(2);
    expect(mockProductsRepository.update).toHaveBeenCalledWith(2, dto);
  });

  it('should remove a product when it exists', async () => {
    const existing: Product = {
      id: 4,
      name: 'Headset',
      category: 'Audio',
      description: 'Com microfone',
      price: 250,
      stock: 12,
    };

    mockProductsRepository.findActiveById.mockResolvedValue(existing);
    mockProductsRepository.delete.mockResolvedValue(undefined);

    await expect(service.remove(4)).resolves.toBeUndefined();
    expect(mockProductsRepository.findActiveById).toHaveBeenCalledWith(4);
    expect(mockProductsRepository.delete).toHaveBeenCalledWith(4);
  });

  it('should activate an inactive product', async () => {
    const inactive: Product = {
      id: 6,
      name: 'Mousepad',
      category: 'Perifericos',
      description: 'Grande',
      price: 80,
      stock: 20,
      is_active: false,
    };

    const active: Product = { ...inactive, is_active: true };

    mockProductsRepository.findById.mockResolvedValue(inactive);
    mockProductsRepository.activate.mockResolvedValue(active);

    await expect(service.activate(6)).resolves.toEqual(active);
    expect(mockProductsRepository.findById).toHaveBeenCalledWith(6);
    expect(mockProductsRepository.activate).toHaveBeenCalledWith(6);
  });

  it('should return existing product when activating an already active product', async () => {
    const active: Product = {
      id: 7,
      name: 'Cadeira',
      category: 'Moveis',
      description: 'Ergonomica',
      price: 900,
      stock: 3,
      is_active: true,
    };

    mockProductsRepository.findById.mockResolvedValue(active);

    await expect(service.activate(7)).resolves.toEqual(active);
    expect(mockProductsRepository.findById).toHaveBeenCalledWith(7);
    expect(mockProductsRepository.activate).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when activating non-existing product', async () => {
    mockProductsRepository.findById.mockResolvedValue(null);

    await expect(service.activate(404)).rejects.toThrow(NotFoundException);
    expect(mockProductsRepository.activate).not.toHaveBeenCalled();
  });
});
