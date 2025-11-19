// src/modules/unspsc/services/unspsc-colombia-import.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unspsc } from '../entities/unspsc.entity';
import * as fs from 'fs';

interface ColombiaUnspscRow {
  segmentCode: string;
  segmentName: string;
  familyCode: string;
  familyName: string;
  classCode: string;
  className: string;
  commodityCode: string;
  commodityName: string;
}

interface ImportResult {
  imported: number;
  errors: Array<{ line: string; error: string }>;
}

@Injectable()
export class UnspscColombiaImportService {
  private readonly logger = new Logger(UnspscColombiaImportService.name);

  constructor(
    @InjectRepository(Unspsc)
    private readonly unspscRepository: Repository<Unspsc>,
  ) {}

  async importColombiaUnspsc(filePath: string): Promise<ImportResult> {
    try {
      this.logger.log(`🇨🇴 Importando UNSPSC Colombia desde: ${filePath}`);

      const csvData = fs.readFileSync(filePath, 'utf8');
      const lines = csvData.split('\n').filter((line) => line.trim());

      this.logger.log(`📁 Total de líneas: ${lines.length}`);

      // Filtrar líneas de datos (que contienen números de código)
      const dataLines = lines.filter((line) => {
        return (
          line.match(/^\d+,/) && // Empieza con número
          !line.includes('traducción') &&
          !line.includes('castellano') &&
          !line.includes('Código Segmento')
        );
      });

      this.logger.log(`📊 Líneas de datos: ${dataLines.length}`);

      const result = await this.processColombiaData(dataLines);

      this.logger.log(
        `✅ Importación completada: ${result.imported} importados, ${result.errors.length} errores`,
      );

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      this.logger.error(`❌ Importación fallida: ${errorMessage}`);
      throw error;
    }
  }

  private async processColombiaData(lines: string[]): Promise<ImportResult> {
    const errors: Array<{ line: string; error: string }> = [];
    const allEntities: Unspsc[] = [];
    const processedCodes = new Set<string>();

    for (const line of lines) {
      try {
        const row = this.parseColombiaRow(line);
        const entities = this.createHierarchyEntities(row);

        // Agregar solo códigos nuevos
        for (const entity of entities) {
          if (!processedCodes.has(entity.code)) {
            allEntities.push(entity);
            processedCodes.add(entity.code);
          }
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        errors.push({ line, error: errorMessage });
      }
    }

    this.logger.log(`🔄 Guardando ${allEntities.length} entidades únicas...`);

    // Guardar en lotes
    const batchSize = 1000;
    let imported = 0;

    for (let i = 0; i < allEntities.length; i += batchSize) {
      const batch = allEntities.slice(i, i + batchSize);
      await this.unspscRepository.save(batch);
      imported += batch.length;
      this.logger.log(
        `✅ Lote ${i / batchSize + 1}: ${batch.length} guardados`,
      );
    }

    return { imported, errors };
  }

  private parseColombiaRow(line: string): ColombiaUnspscRow {
    // Manejar CSV con comillas
    const cells = this.parseCsvLine(line);

    if (cells.length < 8) {
      throw new Error(`Fila incompleta: ${line}`);
    }

    return {
      segmentCode: this.normalizeCode(cells[0]),
      segmentName: cells[1].replace(/"/g, ''),
      familyCode: this.normalizeCode(cells[2]),
      familyName: cells[3].replace(/"/g, ''),
      classCode: this.normalizeCode(cells[4]),
      className: cells[5].replace(/"/g, ''),
      commodityCode: this.normalizeCode(cells[6]),
      commodityName: cells[7].replace(/"/g, ''),
    };
  }

  private normalizeCode(code: string): string {
    // Convertir a 8 dígitos según nivel
    const cleanCode = code.replace(/\D/g, '').trim();

    if (cleanCode.length === 2) return cleanCode + '000000'; // Segmento
    if (cleanCode.length === 4) return cleanCode + '0000'; // Familia
    if (cleanCode.length === 6) return cleanCode + '00'; // Clase
    if (cleanCode.length === 8) return cleanCode; // Producto

    throw new Error(`Código inválido: ${code}`);
  }

  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  private createHierarchyEntities(row: ColombiaUnspscRow): Unspsc[] {
    const entities: Unspsc[] = [];

    // 1. SEGMENTO (nivel 1) - NO tiene parent
    const segment = this.unspscRepository.create({
      code: row.segmentCode,
      name: row.segmentName,
      level: 'segment',
      parentCode: undefined, // ✅ USAR undefined en lugar de null
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    entities.push(segment);

    // 2. FAMILIA (nivel 2) - Parent: Segmento
    const family = this.unspscRepository.create({
      code: row.familyCode,
      name: row.familyName,
      level: 'family',
      parentCode: row.segmentCode, // ✅ Parent es el segmento
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    entities.push(family);

    // 3. CLASE (nivel 3) - Parent: Familia
    const classEntity = this.unspscRepository.create({
      code: row.classCode,
      name: row.className,
      level: 'class',
      parentCode: row.familyCode, // ✅ Parent es la familia
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    entities.push(classEntity);

    // 4. COMMODITY/PRODUCTO (nivel 4) - Parent: Clase
    const commodity = this.unspscRepository.create({
      code: row.commodityCode,
      name: row.commodityName,
      level: 'commodity',
      parentCode: row.classCode, // ✅ Parent es la clase
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    entities.push(commodity);

    return entities;
  }

  async getImportStats(): Promise<{ total: number; byLevel: any }> {
    const total = await this.unspscRepository.count();

    const byLevel = await this.unspscRepository
      .createQueryBuilder('unspsc')
      .select('unspsc.level, COUNT(*) as count')
      .groupBy('unspsc.level')
      .getRawMany();

    return { total, byLevel };
  }

  async clearDatabase(): Promise<void> {
    this.logger.log('🧹 Limpiando base de datos UNSPSC...');
    await this.unspscRepository.clear();
    this.logger.log('✅ Base de datos limpiada');
  }
}
