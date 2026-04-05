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
    findActiveById: jest.fn(),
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
      products: [{ id_product: 10, amount: 1 }],
    };

    mockProductsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should create order without updating stock', async () => {
    const dto: CreateOrderDto = {
      products: [
        { id_product: 1, amount: 2 },
        { id_product: 2, amount: 1 },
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

    mockProductsRepository.findActiveById
      .mockResolvedValueOnce({ ...p1 })
      .mockResolvedValueOnce({ ...p2 });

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

    await expect(service.create(dto)).resolves.toEqual(savedOrder);
    expect(mockOrdersRepository.create).toHaveBeenCalledTimes(1);
    expect(mockOrdersRepository.save).toHaveBeenCalledTimes(1);
    expect(mockProductsRepository.save).not.toHaveBeenCalled();
    expect(newOrder.status).toBe(OrderStatus.PENDING);
    expect(newOrder.total_order).toBe(400);
  });

  it('should throw BadRequestException when creating order with insufficient stock', async () => {
    const dto: CreateOrderDto = {
      products: [{ id_product: 10, amount: 3 }],
    };

    const product: Product = {
      id: 10,
      name: 'Mouse',
      category: 'Perifericos',
      description: 'Sem fio',
      price: 100,
      stock: 2,
    };

    mockProductsRepository.findActiveById.mockResolvedValue(product);

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
    expect(mockProductsRepository.save).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when creating order with inactive product', async () => {
    const dto: CreateOrderDto = {
      products: [{ id_product: 10, amount: 1 }],
    };

    mockProductsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should complete a pending order', async () => {
    const order = {
      id: 1,
      items: [
        {
          amount: 2,
          product: { id: 10 },
        },
      ],
      status: OrderStatus.PENDING,
    } as Order;

    const product: Product = {
      id: 10,
      name: 'Mouse',
      category: 'Perifericos',
      description: 'Sem fio',
      price: 100,
      stock: 5,
    };

    const completedOrder = {
      ...order,
      status: OrderStatus.COMPLETED,
    } as Order;

    mockOrdersRepository.findById.mockResolvedValue(order);
    mockProductsRepository.findActiveById.mockResolvedValue(product);
    mockProductsRepository.save.mockResolvedValue({
      ...product,
      stock: 3,
    });
    mockOrdersRepository.save.mockResolvedValue(completedOrder);

    await expect(service.complete(1)).resolves.toEqual(completedOrder);
    expect(mockOrdersRepository.findById).toHaveBeenCalledWith(1);
    expect(mockProductsRepository.findActiveById).toHaveBeenCalledWith(10);
    expect(mockProductsRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, stock: 3 }),
    );
    expect(mockOrdersRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: OrderStatus.COMPLETED }),
    );
  });

  it('should throw NotFoundException when completing a nonexistent order', async () => {
    mockOrdersRepository.findById.mockResolvedValue(null);

    await expect(service.complete(999)).rejects.toThrow(NotFoundException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when completing an order already completed', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      status: OrderStatus.COMPLETED,
    } as Order);

    await expect(service.complete(1)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when completing order with missing product', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      items: [
        {
          amount: 1,
          product: { id: 50 },
        },
      ],
      status: OrderStatus.PENDING,
    } as Order);
    mockProductsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.complete(1)).rejects.toThrow(NotFoundException);
    expect(mockProductsRepository.save).not.toHaveBeenCalled();
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when completing order with inactive product', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      items: [
        {
          amount: 1,
          product: { id: 10 },
        },
      ],
      status: OrderStatus.PENDING,
    } as Order);
    mockProductsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.complete(1)).rejects.toThrow(NotFoundException);
    expect(mockProductsRepository.save).not.toHaveBeenCalled();
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when completing order with insufficient stock', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      items: [
        {
          amount: 3,
          product: { id: 10 },
        },
      ],
      status: OrderStatus.PENDING,
    } as Order);
    mockProductsRepository.findActiveById.mockResolvedValue({
      id: 10,
      name: 'Mouse',
      category: 'Perifericos',
      description: 'Sem fio',
      price: 100,
      stock: 2,
    } as Product);

    await expect(service.complete(1)).rejects.toThrow(BadRequestException);
    expect(mockProductsRepository.save).not.toHaveBeenCalled();
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when completing a cancelled order', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      status: OrderStatus.CANCELLED,
    } as Order);

    await expect(service.complete(1)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should cancel a pending order', async () => {
    const order = {
      id: 1,
      status: OrderStatus.PENDING,
    } as Order;

    const cancelledOrder = {
      ...order,
      status: OrderStatus.CANCELLED,
    } as Order;

    mockOrdersRepository.findById.mockResolvedValue(order);
    mockOrdersRepository.save.mockResolvedValue(cancelledOrder);

    await expect(service.cancel(1)).resolves.toEqual(cancelledOrder);
    expect(mockOrdersRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: OrderStatus.CANCELLED }),
    );
  });

  it('should throw NotFoundException when cancelling a nonexistent order', async () => {
    mockOrdersRepository.findById.mockResolvedValue(null);

    await expect(service.cancel(999)).rejects.toThrow(NotFoundException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when cancelling a completed order', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      status: OrderStatus.COMPLETED,
    } as Order);

    await expect(service.cancel(1)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when cancelling an already cancelled order', async () => {
    mockOrdersRepository.findById.mockResolvedValue({
      id: 1,
      status: OrderStatus.CANCELLED,
    } as Order);

    await expect(service.cancel(1)).rejects.toThrow(BadRequestException);
    expect(mockOrdersRepository.save).not.toHaveBeenCalled();
  });
});
