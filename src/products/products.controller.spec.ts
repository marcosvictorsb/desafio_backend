import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ParseIntPipe } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create.product.dto';
import { UpdateProductDto } from './dto/update.product.dto';

describe('ProductsController', () => {
  let controller: ProductsController;

  const mockProductsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    activate: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate findAll', async () => {
    const products = [{ id: 1 }];
    mockProductsService.findAll.mockResolvedValue(products);

    await expect(controller.findAll()).resolves.toEqual(products);
    expect(mockProductsService.findAll).toHaveBeenCalledTimes(1);
  });

  it('should delegate findOne', async () => {
    const product = { id: 10 };
    mockProductsService.findOne.mockResolvedValue(product);

    await expect(controller.findOne(10)).resolves.toEqual(product);
    expect(mockProductsService.findOne).toHaveBeenCalledWith(10);
  });

  it('should delegate create', async () => {
    const dto: CreateProductDto = {
      name: 'Monitor',
      category: 'Perifericos',
      description: '27 pol',
      price: 1200,
      stock: 4,
    };

    const created = { id: 20, ...dto };
    mockProductsService.create.mockResolvedValue(created);

    await expect(controller.create(dto)).resolves.toEqual(created);
    expect(mockProductsService.create).toHaveBeenCalledWith(dto);
  });

  it('should delegate update with numeric id conversion', async () => {
    const dto: UpdateProductDto = { stock: 5 };
    const updated = { id: 30, stock: 5 };
    mockProductsService.update.mockResolvedValue(updated);

    await expect(controller.update('30', dto)).resolves.toEqual(updated);
    expect(mockProductsService.update).toHaveBeenCalledWith(30, dto);
  });

  it('should delegate remove with numeric id conversion', async () => {
    mockProductsService.remove.mockResolvedValue(undefined);

    await expect(controller.remove('7')).resolves.toBeUndefined();
    expect(mockProductsService.remove).toHaveBeenCalledWith(7);
  });

  it('should delegate activate', async () => {
    const product = { id: 9, is_active: true };
    mockProductsService.activate.mockResolvedValue(product);

    await expect(controller.activate(9)).resolves.toEqual(product);
    expect(mockProductsService.activate).toHaveBeenCalledWith(9);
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
