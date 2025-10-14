import { Controller, Get, Query } from '@nestjs/common';
import { LicitacionesService } from './licitaciones.service';

@Controller('licitaciones')
export class LicitacionesController {
  constructor(private readonly licitacionesService: LicitacionesService) {}

  @Get('resumen')
  async getResumen(
    @Query('departamento') departamento?: string,
    @Query('municipio') municipio?: string,
    @Query('estado') estado?: string,
  ) {
    return this.licitacionesService.getConvocadosResumen({
      departamento,
      municipio,
      estado,
    });
  }

  @Get('por-perfil')
  async getPorPerfil(
    @Query('departamento') departamento?: string,
    @Query('municipio') municipio?: string,
    @Query('valor_min') valorMin?: string,
    @Query('valor_max') valorMax?: string,
    @Query('estado') estado?: string,
    @Query('sector') sector?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 50;

    return this.licitacionesService.getConvocadosPorPerfil(
      {
        departamento,
        municipio,
        valor_min: valorMin ? parseInt(valorMin, 10) : undefined,
        valor_max: valorMax ? parseInt(valorMax, 10) : undefined,
        estado,
        sector,
      },
      pageNum,
      limitNum,
    );
  }

  @Get('probar-todos-publicados')
  async probarTodosPublicados(@Query('departamento') departamento?: string) {
    const procesos = await this.licitacionesService.fetchAllProcesos(
      departamento,
      'Publicado',
    );

    return {
      total: procesos.length,
      departamento,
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
