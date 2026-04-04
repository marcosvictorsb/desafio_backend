import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { ProductsRepository } from '../products/products.repository';
import { OrdersRepository } from './orders.repository';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create.order.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { Product } from '../products/entities/product.entity';

describe('OrdersService', () => {
  let service: OrdersService;

  const mockOrdersRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockProductsRepository = {
    findById: jest.fn(),
    save: jest.fn(),
  };

  const mockLogger = {
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: mockOrdersRepository,
        },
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

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all orders', async () => {
    const orders = [{ id: 1 } as Order];
    mockOrdersRepository.findAll.mockResolvedValue(orders);

    await expect(service.findAll()).resolves.toEqual(orders);
    expect(mockOrdersRepository.findAll).toHaveBeenCalledTimes(1);
  });

  it('should return one order when found', async () => {
    const order = { id: 1 } as Order;
    mockOrdersRepository.findById.mockResolvedValue(order);

    await expect(service.findOne(1)).resolves.toEqual(order);
    expect(mockOrdersRepository.findById).toHaveBeenCalledWith(1);
  });

  it('should throw NotFoundException when order does not exist', async () => {
    mockOrdersRepository.findById.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException when products array is invalid', async () => {
    const dto = { products: [] } as CreateOrderDto;

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when any product does not exist', async () => {
    const dto: CreateOrderDto = {
      products: [{ id_product: '10', amount: 1 }],
    };

    mockProductsRepository.findById.mockResolvedValue(null);

    await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when stock is insufficient', async () => {
    const dto: CreateOrderDto = {
      products: [{ id_product: '10', amount: 3 }],
    };

    const product: Product = {
      id: 10,
      name: 'Mouse',
      category: 'Perifericos',
      description: 'Sem fio',
      price: 100,
      stock: 2,
    };

    mockProductsRepository.findById.mockResolvedValue(product);

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should create order and update stock', async () => {
    const dto: CreateOrderDto = {
      products: [
        { id_product: '1', amount: 2 },
        { id_product: '2', amount: 1 },
      ],
    };

    const p1: Product = {
      id: 1,
      name: 'Mouse',
      category: 'Perifericos',
      description: 'Sem fio',
      price: 100,
      stock: 10,
    };

    const p2: Product = {
      id: 2,
      name: 'Teclado',
      category: 'Perifericos',
      description: 'Mecanico',
      price: 200,
      stock: 5,
    };

    mockProductsRepository.findById
      .mockResolvedValueOnce({ ...p1 })
      .mockResolvedValueOnce({ ...p2 })
      .mockResolvedValueOnce(p1)
      .mockResolvedValueOnce(p2);

    const newOrder = {
      id: 0,
      items: [],
      total_order: 0,
      status: OrderStatus.PENDING,
      created_at: new Date(),
    } as Order;

    const savedOrder = {
      ...newOrder,
      id: 55,
      total_order: 400,
    } as Order;

    mockOrdersRepository.create.mockReturnValue(newOrder);
    mockOrdersRepository.save.mockResolvedValue(savedOrder);
    mockProductsRepository.save.mockResolvedValue({} as Product);

    await expect(service.create(dto)).resolves.toEqual(savedOrder);
    expect(mockOrdersRepository.create).toHaveBeenCalledTimes(1);
    expect(mockOrdersRepository.save).toHaveBeenCalledTimes(1);
    expect(mockProductsRepository.save).toHaveBeenCalledTimes(2);
    expect(newOrder.status).toBe(OrderStatus.PENDING);
    expect(newOrder.total_order).toBe(400);
  });
});
