// src/modules/procesos/procesos.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcesosService } from './procesos.service';
import { ProcesosController } from './procesos.controller';
import { EstadoProceso } from './entities/estado-proceso.entity';
import { TipoProceso } from './entities/tipo-proceso.entity';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([EstadoProceso, TipoProceso])],
  controllers: [ProcesosController],
  providers: [ProcesosService],
  exports: [ProcesosService], // ← ESTA LÍNEA ES CRÍTICA
})
export class ProcesosModule {}
