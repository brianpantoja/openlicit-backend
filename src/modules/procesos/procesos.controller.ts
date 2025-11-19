import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
} from '@nestjs/common';
import { ProcesosService } from './procesos.service';
import { SearchProcesoDto } from './dto/search-proceso.dto';
import { SearchProcesoResponseDto } from './dto/proceso-response.dto';
import { EstadoProceso } from './entities/estado-proceso.entity';
import { TipoProceso } from './entities/tipo-proceso.entity';

@Controller('procesos')
export class ProcesosController {
  constructor(private readonly procesosService: ProcesosService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  async searchProcesses(
    @Body() searchDto: SearchProcesoDto,
  ): Promise<SearchProcesoResponseDto> {
    return this.procesosService.searchProcesses(searchDto);
  }
  @Get('statuses')
  async getStatuses(): Promise<EstadoProceso[]> {
    return this.procesosService.getStatuses();
  }

  @Get('process-types')
  async getProcessTypes(): Promise<TipoProceso[]> {
    return this.procesosService.getProcessTypes();
  }
}
