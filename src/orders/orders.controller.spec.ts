import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ParseIntPipe } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create.order.dto';

describe('OrdersController', () => {
  let controller: OrdersController;

  const mockOrdersService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    complete: jest.fn(),
    cancel: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: mockOrdersService,
        },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate findAll', async () => {
    const orders = [{ id: 1 }];
    mockOrdersService.findAll.mockResolvedValue(orders);

    await expect(controller.findAll()).resolves.toEqual(orders);
    expect(mockOrdersService.findAll).toHaveBeenCalledTimes(1);
  });

  it('should delegate findOne', async () => {
    const order = { id: 2 };
    mockOrdersService.findOne.mockResolvedValue(order);

    await expect(controller.findOne(2)).resolves.toEqual(order);
    expect(mockOrdersService.findOne).toHaveBeenCalledWith(2);
  });

  it('should delegate create', async () => {
    const dto: CreateOrderDto = {
      products: [{ id_product: '1', amount: 1 }],
    };

    const order = { id: 3 };
    mockOrdersService.create.mockResolvedValue(order);

    await expect(controller.create(dto)).resolves.toEqual(order);
    expect(mockOrdersService.create).toHaveBeenCalledWith(dto);
  });

  it('should delegate complete', async () => {
    const order = { id: 4, status: 'completed' };
    mockOrdersService.complete.mockResolvedValue(order);

    await expect(controller.complete(4)).resolves.toEqual(order);
    expect(mockOrdersService.complete).toHaveBeenCalledWith(4);
  });

  it('should delegate cancel', async () => {
    const order = { id: 5, status: 'cancelled' };
    mockOrdersService.cancel.mockResolvedValue(order);

    await expect(controller.cancel(5)).resolves.toEqual(order);
    expect(mockOrdersService.cancel).toHaveBeenCalledWith(5);
  });

  it('should reject non-numeric id in ParseIntPipe', async () => {
    const pipe = new ParseIntPipe();

    await expect(
      pipe.transform('abc', {
        type: 'param',
        metatype: Number,
        data: 'id',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
