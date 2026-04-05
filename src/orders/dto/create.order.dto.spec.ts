import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateOrderDto } from './create.order.dto';

describe('CreateOrderDto', () => {
  it('should fail when body is empty', async () => {
    const dto = plainToInstance(CreateOrderDto, {});
    const errors = await validate(dto);

    const constraints = errors.flatMap((error) =>
      error.constraints ? Object.values(error.constraints) : [],
    );

    expect(constraints).toContain('products is required');
  });

  it('should fail when products is an empty array', async () => {
    const dto = plainToInstance(CreateOrderDto, { products: [] });
    const errors = await validate(dto);

    const constraints = errors.flatMap((error) =>
      error.constraints ? Object.values(error.constraints) : [],
    );

    expect(constraints).toContain('products must contain at least 1 item');
  });

  it('should fail when nested product item is invalid', async () => {
    const dto = plainToInstance(CreateOrderDto, {
      products: [{ id_product: '', amount: 0 }],
    });

    const errors = await validate(dto);
    const nestedMessages = JSON.stringify(errors);

    expect(nestedMessages).toContain('id_product must be an integer number');
    expect(nestedMessages).toContain('amount must be greater than 0');
  });

  it('should pass when payload is valid', async () => {
    const dto = plainToInstance(CreateOrderDto, {
      products: [{ id_product: 1, amount: 2 }],
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
