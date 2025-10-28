// src/modules/licitaciones/licitaciones.controller.ts
import { Controller, Get, Query, Param, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { LicitacionesService } from './licitaciones.service';

@Controller('licitaciones')
export class LicitacionesController {
  constructor(private readonly licitacionesService: LicitacionesService) {}

  @Get()
  async getLicitaciones(
    @Query('department') department?: string,
    @Query('municipality') municipality?: string,
    @Query('status') status?: string,
    @Query('summaryStatus') summaryStatus?: string,
    @Query('modality') modality?: string,
    @Query('contractType') contractType?: string,
    @Query('minAmount') minAmount?: string,
    @Query('maxAmount') maxAmount?: string,
    @Query('sector') sector?: string,
    @Query('companyId') companyId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.licitacionesService.searchProcesses({
      department,
      municipality,
      status,
      summaryStatus: summaryStatus || 'Activas', // Por defecto solo activas
      modality,
      contractType,
      minAmount: minAmount ? parseInt(minAmount, 10) : undefined,
      maxAmount: maxAmount ? parseInt(maxAmount, 10) : undefined,
      sector,
      companyId,
      page,
      limit,
    });
  }

  @Get('resumen')
  async getResumen(
    @Query('department') department?: string,
    @Query('municipality') municipality?: string,
    @Query('status') status?: string,
  ) {
    return this.licitacionesService.getSummary({
      department,
      municipality,
      status,
    });
  }

  @Get('por-empresa/:companyId')
  async getPorEmpresa(
    @Param('companyId') companyId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.licitacionesService.searchByCompany(companyId, page, limit);
  }

  @Get('filtros-disponibles')
  async getFiltrosDisponibles() {
    return this.licitacionesService.getAvailableFilters();
  }
  @Get('debug-secop')
async debugSecop(
  @Query('department') department?: string,
  @Query('municipality') municipality?: string,
) {
  return this.licitacionesService.debugSecopData(department, municipality);
}

}
