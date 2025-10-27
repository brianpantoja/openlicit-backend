import { Injectable, NotFoundException } from '@nestjs/common';
import { LicitacionesService } from './licitaciones.service';
import { Repository } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { LicitacionDto } from './dto/licitacion.dto';

@Injectable()
export class LicitacionesEmpresaService {
  constructor(
    private readonly licitacionesService: LicitacionesService,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
  ) {}

  async buscarPorEmpresa(
    companyId: string, // ahora es string
    page = 1,
    limit = 50,
  ): Promise<{
    totalProcesos: number;
    page: number;
    limit: number;
    filtrosAplicados: any;
    procesos: LicitacionDto[];
  }> {
    const company = await this.companyRepo.findOne({
      where: { id: companyId },
      relations: ['sectors'], // traemos los sectores relacionados
    });

    if (!company) throw new NotFoundException(`Empresa con id ${companyId} no encontrada`);

    // Construimos filtros basados en la empresa usando la nueva estructura
    const filtros: any = {
      sectores: company.sectors.map(s => s.sector), // obtenemos solo los nombres de los sectores
      department: company.location?.department,
      municipality: company.location?.municipality,
      minAmount: company.location?.minAmount,
      maxAmount: company.location?.maxAmount,
    };

    return this.licitacionesService.getConvocadosPorPerfil(filtros, page, limit);
  }
}
