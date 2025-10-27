// src/licitaciones/licitaciones.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { LicitacionesService } from './licitaciones.service';
import { LicitacionesController } from './licitaciones.controller';
import { LicitacionesEmpresaController } from './licitaciones-empresa.controller';
import { LicitacionesEmpresaService } from './licitaciones-empresa.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/entities/company.entity';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([Company])],
  controllers: [LicitacionesController, LicitacionesEmpresaController],
  providers: [LicitacionesService, LicitacionesEmpresaService],
  exports: [LicitacionesService, LicitacionesEmpresaService],
})
export class LicitacionesModule {}
