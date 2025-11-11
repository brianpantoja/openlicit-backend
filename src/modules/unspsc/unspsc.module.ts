// src/unspsc/unspsc.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnspscService } from './unspsc.service';
import { UnspscController } from './unspsc.controller';
import { Unspsc } from './entities/unspsc.entity';
import { UnspscImportService } from './import/unspsc-import.service';
import { UnspscImportController } from './import/unspsc-import.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Unspsc])],
  controllers: [UnspscController, UnspscImportController],
  providers: [UnspscService, UnspscImportService],
  exports: [UnspscService], // Para usar en otros módulos
})
export class UnspscModule {}
