import { OrdersRepository } from './orders.repository';
import { Order } from './entities/order.entity';

describe('OrdersRepository', () => {
  const ormRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const repository = new OrdersRepository(ormRepo as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should find all orders with relations', async () => {
    const orders = [{ id: 1 } as Order];
    ormRepo.find.mockResolvedValue(orders);

    await expect(repository.findAll()).resolves.toEqual(orders);
    expect(ormRepo.find).toHaveBeenCalledWith({ relations: ['items', 'items.product'] });
  });

  it('should find one order by id with relations', async () => {
    const order = { id: 4 } as Order;
    ormRepo.findOne.mockResolvedValue(order);

    await expect(repository.findById(4)).resolves.toEqual(order);
    expect(ormRepo.findOne).toHaveBeenCalledWith({
      where: { id: 4 },
      relations: ['items', 'items.product'],
    });
  });

  it('should save order', async () => {
    const order = { id: 8 } as Order;
    ormRepo.save.mockResolvedValue(order);

    await expect(repository.save(order)).resolves.toEqual(order);
    expect(ormRepo.save).toHaveBeenCalledWith(order);
  });

  it('should create order entity', () => {
    const order = { id: 0 } as Order;
    ormRepo.create.mockReturnValue(order);

    expect(repository.create()).toEqual(order);
    expect(ormRepo.create).toHaveBeenCalledTimes(1);
  });
});
