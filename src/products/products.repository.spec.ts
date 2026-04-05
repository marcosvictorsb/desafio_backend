import { ProductsRepository } from './products.repository';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create.product.dto';
import { UpdateProductDto } from './dto/update.product.dto';

describe('ProductsRepository', () => {
  const ormRepo = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const repository = new ProductsRepository(ormRepo as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should find all products', async () => {
    const list = [{ id: 1 } as Product];
    ormRepo.find.mockResolvedValue(list);

    await expect(repository.findAll()).resolves.toEqual(list);
    expect(ormRepo.find).toHaveBeenCalledTimes(1);
  });

  it('should find only active products', async () => {
    const list = [{ id: 1, is_active: true } as Product];
    ormRepo.find.mockResolvedValue(list);

    await expect(repository.findAllActive()).resolves.toEqual(list);
    expect(ormRepo.find).toHaveBeenCalledWith({ where: { is_active: true } });
  });

  it('should find one product by id', async () => {
    const product = { id: 11 } as Product;
    ormRepo.findOneBy.mockResolvedValue(product);

    await expect(repository.findById(11)).resolves.toEqual(product);
    expect(ormRepo.findOneBy).toHaveBeenCalledWith({ id: 11 });
  });

  it('should find one active product by id', async () => {
    const product = { id: 11, is_active: true } as Product;
    ormRepo.findOneBy.mockResolvedValue(product);

    await expect(repository.findActiveById(11)).resolves.toEqual(product);
    expect(ormRepo.findOneBy).toHaveBeenCalledWith({ id: 11, is_active: true });
  });

  it('should create and save product', async () => {
    const dto: CreateProductDto = {
      name: 'Webcam',
      category: 'Perifericos',
      description: 'HD',
      price: 350,
      stock: 8,
    };

    const entity = { id: 0, ...dto } as Product;
    const saved = { ...entity, id: 40 } as Product;

    ormRepo.create.mockReturnValue(entity);
    ormRepo.save.mockResolvedValue(saved);

    await expect(repository.create(dto)).resolves.toEqual(saved);
    expect(ormRepo.create).toHaveBeenCalledWith(dto);
    expect(ormRepo.save).toHaveBeenCalledWith(entity);
  });

  it('should update and return refreshed entity', async () => {
    const dto: UpdateProductDto = { stock: 99 };
    const updated = { id: 2, stock: 99 } as Product;

    ormRepo.update.mockResolvedValue(undefined);
    ormRepo.findOneBy.mockResolvedValue(updated);

    await expect(repository.update(2, dto)).resolves.toEqual(updated);
    expect(ormRepo.update).toHaveBeenCalledWith(2, dto);
    expect(ormRepo.findOneBy).toHaveBeenCalledWith({ id: 2 });
  });

  it('should deactivate product', async () => {
    ormRepo.update.mockResolvedValue(undefined);

    await expect(repository.delete(5)).resolves.toBeUndefined();
    expect(ormRepo.update).toHaveBeenCalledWith(5, { is_active: false });
  });

  it('should activate product', async () => {
    const product = { id: 5, is_active: true } as Product;
    ormRepo.update.mockResolvedValue(undefined);
    ormRepo.findOneBy.mockResolvedValue(product);

    await expect(repository.activate(5)).resolves.toEqual(product);
    expect(ormRepo.update).toHaveBeenCalledWith(5, { is_active: true });
    expect(ormRepo.findOneBy).toHaveBeenCalledWith({ id: 5 });
  });

  it('should save product entity directly', async () => {
    const entity = { id: 10 } as Product;
    ormRepo.save.mockResolvedValue(entity);

    await expect(repository.save(entity)).resolves.toEqual(entity);
    expect(ormRepo.save).toHaveBeenCalledWith(entity);
  });
});
