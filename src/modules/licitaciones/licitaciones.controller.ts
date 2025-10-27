import { Controller, Get, Query } from '@nestjs/common';
import { LicitacionesService } from './licitaciones.service';

@Controller('licitaciones')
export class LicitacionesController {
  constructor(private readonly licitacionesService: LicitacionesService) {}

  @Get('resumen')
  async getResumen(
    @Query('department') department?: string,
    @Query('municipality') municipality?: string,
    @Query('estado') estado?: string,
  ) {
    return this.licitacionesService.getConvocadosResumen({
      department,
      municipality,
      estado,
    });
  }

  @Get('por-perfil')
  async getPorPerfil(
    @Query('department') department?: string,
    @Query('municipality') municipality?: string,
    @Query('minAmount') valorMin?: string,
    @Query('maxAmount') valorMax?: string,
    @Query('estado') estado?: string,
    @Query('sector') sector?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 50;

    return this.licitacionesService.getConvocadosPorPerfil(
      {
        department,
        municipality,
        minAmount: valorMin ? parseInt(valorMin, 10) : undefined,
        maxAmount: valorMax ? parseInt(valorMax, 10) : undefined,
        estado,
        sector,
      },
      pageNum,
      limitNum,
    );
  }

  @Get('probar-todos-publicados')
  async probarTodosPublicados(@Query('department') department?: string) {
    const procesos = await this.licitacionesService.fetchAllProcesos(
      department,
      'Publicado',
    );

    return {
      total: procesos.length,
      department,
    };
  }

  // 🔹 Endpoint optimizado: devuelve lista fija de sectores
  @Get('sectores-detectados')
  async getSectoresDetectados() {
    const sectores = [
      'Tecnología e Informática',
      'Construcción e Infraestructura',
      'Salud',
      'Educación',
      'Transporte y Logística',
      'Agropecuario',
      'Servicios Financieros',
      'Servicios Generales',
      'Seguridad y Defensa',
      'Otro',
    ];

    return {
      total: sectores.length,
      sectores: sectores.map(nombre => ({ nombre })),
    };
  }
}
