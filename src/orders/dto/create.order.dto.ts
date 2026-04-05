import { Type } from 'class-transformer';
import {
  IsDefined,
  IsArray, IsString, IsInt, IsPositive,
  ValidateNested, ArrayMinSize, IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ description: 'ID do produto' })
  @IsDefined({ message: 'id_product is required' })
  @IsInt({ message: 'id_product must be an integer number' })
  @IsPositive({ message: 'id_product must be greater than 0' })
  id_product: number;

  @ApiProperty()
  @IsDefined({ message: 'amount is required' })
  @IsInt({ message: 'amount must be an integer number' })
  @IsPositive({ message: 'amount must be greater than 0' })
  amount: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemDto] })
  @IsDefined({ message: 'products is required' })
  @IsArray({ message: 'products must be an array' })
  @ArrayMinSize(1, { message: 'products must contain at least 1 item' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  products: OrderItemDto[];
}