import {
  IsDefined,
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsOptional,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty()
  @IsDefined({ message: 'name is required' })
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name should not be empty' })
  name: string;

  @ApiProperty()
  @IsDefined({ message: 'category is required' })
  @IsString({ message: 'category must be a string' })
  @IsNotEmpty({ message: 'category should not be empty' })
  category: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @IsNotEmpty({ message: 'description should not be empty' })
  description?: string;

  @ApiProperty()
  @IsDefined({ message: 'price is required' })
  @IsNumber({}, { message: 'price must be a number' })
  @IsPositive({ message: 'price must be greater than 0' })
  price: number;

  @ApiProperty()
  @IsDefined({ message: 'stock is required' })
  @IsNumber({}, { message: 'stock must be a number' })
  @Min(0, { message: 'stock must be greater than or equal to 0' })
  stock: number;
}
