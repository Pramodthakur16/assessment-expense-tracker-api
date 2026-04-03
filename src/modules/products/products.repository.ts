import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PageOptionsDto } from '../../common/dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly repository: Repository<Product>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const product = this.repository.create(dto);
    return this.repository.save(product);
  }

  async findAll(pageOptions: PageOptionsDto): Promise<[Product[], number]> {
    return this.repository.findAndCount({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
      skip: pageOptions.skip,
      take: pageOptions.take,
    });
  }

  async findById(id: string): Promise<Product | null> {
    return this.repository.findOne({ where: { id } });
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product | null> {
    await this.repository.update(id, dto);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async existsById(id: string): Promise<boolean> {
    return this.repository.exists({ where: { id } });
  }
}
