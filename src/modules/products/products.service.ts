import { Injectable, NotFoundException } from '@nestjs/common';
import { PageDto, PageMetaDto, PageOptionsDto } from '../../common/dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const product = await this.productsRepository.create(dto);
    return ProductResponseDto.fromEntity(product);
  }

  async findAll(pageOptions: PageOptionsDto): Promise<PageDto<ProductResponseDto>> {
    const [products, itemCount] = await this.productsRepository.findAll(pageOptions);
    const meta = new PageMetaDto(pageOptions, itemCount);
    return new PageDto(
      products.map((p) => ProductResponseDto.fromEntity(p)),
      meta,
    );
  }

  async findOne(id: string): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }
    return ProductResponseDto.fromEntity(product);
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const exists = await this.productsRepository.existsById(id);
    if (!exists) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }
    const updated = await this.productsRepository.update(id, dto);
    return ProductResponseDto.fromEntity(updated!);
  }

  async remove(id: string): Promise<void> {
    const exists = await this.productsRepository.existsById(id);
    if (!exists) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }
    await this.productsRepository.softDelete(id);
  }
}
