// src/licitaciones/licitaciones.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { LicitacionesService } from './licitaciones.service';
import { LicitacionesController } from './licitaciones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/entities/company.entity';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([Company])],
  controllers: [LicitacionesController,],
  providers: [LicitacionesService,],
  exports: [LicitacionesService, ],
})
export class LicitacionesModule {}
