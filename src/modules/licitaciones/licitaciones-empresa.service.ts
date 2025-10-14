import { Injectable, NotFoundException } from '@nestjs/common';
import { LicitacionesService } from './licitaciones.service';
import { Repository } from 'typeorm';
import { Company } from '../company/company.entity';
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
    companyId: number,
    page = 1,
    limit = 50,
  ): Promise<{
    totalProcesos: number;
    page: number;
    limit: number;
    filtrosAplicados: any;
    procesos: LicitacionDto[];
  }> {
    const company = await this.companyRepo.findOne({ where: { id: companyId } });

    if (!company) throw new NotFoundException(`Empresa con id ${companyId} no encontrada`);

    // Construimos filtros basados en la empresa
    const filtros: any = {
      sector: company.sector,
      departamento: company.city || company.municipality,
      municipio: company.municipality,
      valor_min: company.minContractValue,
      valor_max: company.maxContractValue,
    };

    return this.licitacionesService.getConvocadosPorPerfil(filtros, page, limit);
  }
}
