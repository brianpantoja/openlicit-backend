// src/modules/unspsc/services/unspsc.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unspsc } from './entities/unspsc.entity';
import { CreateUnspscDto } from './dto/create-unspsc.dto';
import { UnspscSearchDto } from './dto/search-unspsc.dto';

@Injectable()
export class UnspscService {
  constructor(
    @InjectRepository(Unspsc)
    private readonly unspscRepository: Repository<Unspsc>,
  ) {}

  async create(createUnspscDto: CreateUnspscDto): Promise<Unspsc> {
    const unspsc = this.unspscRepository.create(createUnspscDto);

    if (createUnspscDto.parentCode) {
      const parent = await this.findByCode(createUnspscDto.parentCode);
      if (!parent) {
        throw new NotFoundException(
          `Parent UNSPSC with code ${createUnspscDto.parentCode} not found`,
        );
      }
      unspsc.parent = parent;
    }

    return this.unspscRepository.save(unspsc);
  }

  async findByCode(code: string): Promise<Unspsc | null> {
    return this.unspscRepository.findOne({
      where: { code },
      relations: ['parent', 'children'],
    });
  }

  async search(
    searchDto: UnspscSearchDto,
  ): Promise<{ data: Unspsc[]; total: number }> {
    const query = this.unspscRepository.createQueryBuilder('unspsc');

    if (searchDto.search) {
      query.where('LOWER(unspsc.name) LIKE LOWER(:search)', {
        search: `%${searchDto.search}%`,
      });
    }

    if (searchDto.level) {
      query.andWhere('unspsc.level = :level', { level: searchDto.level });
    }

    if (searchDto.parentCode) {
      query.andWhere('unspsc.parentCode = :parentCode', {
        parentCode: searchDto.parentCode,
      });
    }

    const [data, total] = await query
      .take(searchDto.limit)
      .skip(searchDto.offset)
      .orderBy('unspsc.code', 'ASC')
      .getManyAndCount();

    return { data, total };
  }

  async getTree(parentCode?: string): Promise<Unspsc[]> {
    if (parentCode) {
      // Para árbol con parent específico
      const parent = await this.findByCode(parentCode);
      if (!parent) {
        throw new NotFoundException(`UNSPSC with code ${parentCode} not found`);
      }

      return this.unspscRepository.find({
        where: { parent: { code: parentCode } },
        relations: ['children'],
        order: { code: 'ASC' },
      });
    }

    // Para árbol completo (solo segmentos)
    return this.unspscRepository.find({
      where: { level: 'segment' },
      relations: [
        'children',
        'children.children',
        'children.children.children',
      ],
      order: { code: 'ASC' },
    });
  }

  async getAncestors(code: string): Promise<Unspsc[]> {
    const unspsc = await this.findByCode(code);
    if (!unspsc) {
      throw new NotFoundException(`UNSPSC with code ${code} not found`);
    }

    const ancestors: Unspsc[] = [];
    let current = unspsc.parent;

    while (current) {
      ancestors.push(current);
      current = current.parent;
    }

    return ancestors.reverse();
  }

  async bulkCreate(unspscData: CreateUnspscDto[]): Promise<Unspsc[]> {
    // Para bulk create, mejor procesar en lotes
    const batchSize = 1000;
    const results: Unspsc[] = [];

    for (let i = 0; i < unspscData.length; i += batchSize) {
      const batch = unspscData.slice(i, i + batchSize);
      const batchEntities = batch.map((data) =>
        this.unspscRepository.create(data),
      );
      const savedBatch = await this.unspscRepository.save(batchEntities);
      results.push(...savedBatch);
    }

    return results;
  }

  async update(
    code: string,
    updateData: Partial<CreateUnspscDto>,
  ): Promise<Unspsc> {
    const unspsc = await this.findByCode(code);
    if (!unspsc) {
      throw new NotFoundException(`UNSPSC with code ${code} not found`);
    }

    // Manejar cambio de parent
    if (
      updateData.parentCode &&
      updateData.parentCode !== unspsc.parent?.code
    ) {
      const newParent = await this.findByCode(updateData.parentCode);
      if (!newParent) {
        throw new NotFoundException(
          `Parent UNSPSC with code ${updateData.parentCode} not found`,
        );
      }
      unspsc.parent = newParent;
    }

    Object.assign(unspsc, updateData);
    unspsc.updatedAt = new Date();

    return this.unspscRepository.save(unspsc);
  }

  async remove(code: string): Promise<void> {
    const unspsc = await this.findByCode(code);
    if (!unspsc) {
      throw new NotFoundException(`UNSPSC with code ${code} not found`);
    }

    await this.unspscRepository.remove(unspsc);
  }

  // Método auxiliar para buscar por nivel
  async findByLevel(
    level: 'segment' | 'family' | 'class' | 'commodity',
  ): Promise<Unspsc[]> {
    return this.unspscRepository.find({
      where: { level },
      order: { code: 'ASC' },
    });
  }
}
