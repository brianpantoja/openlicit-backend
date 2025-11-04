import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ProcesosService } from './procesos.service';
import { ProcesosController } from './procesos.controller';
import { EstadoProceso } from './entities/estado-proceso.entity';
import { TipoProceso } from './entities/tipo-proceso.entity';
import { Unspsc } from '../unspsc/entities/unspsc.entity'; 

@Module({
  imports: [
    HttpModule, 
    TypeOrmModule.forFeature([
      EstadoProceso,
      TipoProceso,
      Unspsc // ← CAMBIAR por Unspsc
    ]),
  ],
  controllers: [ProcesosController],
  providers: [ProcesosService],
  exports: [ProcesosService],
})
export class ProcesosModule {}
