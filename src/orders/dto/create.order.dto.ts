import { Type } from 'class-transformer';
import {
  IsArray, IsString, IsInt, IsPositive,
  ValidateNested, ArrayMinSize,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ description: 'ID do produto' })
  @IsString()
  id_product: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  amount: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  products: OrderItemDto[];
}