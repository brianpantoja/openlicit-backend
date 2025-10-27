import { Controller, Get, Param, Query } from '@nestjs/common';
import { LicitacionesEmpresaService } from './licitaciones-empresa.service';

@Controller('licitaciones')
export class LicitacionesEmpresaController {
  constructor(private readonly licitacionesEmpresaService: LicitacionesEmpresaService) {}

  @Get('por-empresa/:companyId')
  async getPorEmpresa(
    @Param('companyId') companyId: string, // ya es string (UUID)
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 50;

    return this.licitacionesEmpresaService.buscarPorEmpresa(
      companyId, // no hacemos parseInt
      pageNum,
      limitNum,
    );
  }
}
