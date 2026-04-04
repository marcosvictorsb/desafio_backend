import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateProductDto } from './create.product.dto';

describe('CreateProductDto', () => {
  it('should fail when body is empty', async () => {
    const dto = plainToInstance(CreateProductDto, {});
    const errors = await validate(dto);

    const constraints = errors.flatMap((error) =>
      error.constraints ? Object.values(error.constraints) : [],
    );

    expect(constraints).toContain('name is required');
    expect(constraints).toContain('category is required');
    expect(constraints).toContain('price is required');
    expect(constraints).toContain('stock is required');
  });

  it('should fail when price and stock are invalid', async () => {
    const dto = plainToInstance(CreateProductDto, {
      name: 'Mouse',
      category: 'Perifericos',
      price: -10,
      stock: -1,
    });

    const errors = await validate(dto);
    const constraints = errors.flatMap((error) =>
      error.constraints ? Object.values(error.constraints) : [],
    );

    expect(constraints).toContain('price must be greater than 0');
    expect(constraints).toContain('stock must be greater than or equal to 0');
  });

  it('should pass when payload is valid', async () => {
    const dto = plainToInstance(CreateProductDto, {
      name: 'Teclado',
      category: 'Perifericos',
      description: 'Mecanico',
      price: 199.9,
      stock: 5,
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
