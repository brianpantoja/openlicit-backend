// src/modules/unspsc/services/unspsc-import.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unspsc } from '../entities/unspsc.entity';
import * as XLSX from 'xlsx';
import * as fs from 'fs';

interface UnspscImportData {
  code: string;
  name: string;
  level: 'segment' | 'family' | 'class' | 'commodity';
  parentCode?: string;
}

interface ImportResult {
  imported: number;
  errors: Array<{ row: any; error: string }>;
}

@Injectable()
export class UnspscImportService {
  private readonly logger = new Logger(UnspscImportService.name);

  constructor(
    @InjectRepository(Unspsc)
    private readonly unspscRepository: Repository<Unspsc>,
  ) {}

  async importFromExcel(filePath: string): Promise<ImportResult> {
    try {
      this.logger.log(`Starting UNSPSC import from: ${filePath}`);

      // Leer archivo Excel
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Convertir a JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      this.logger.log(`Found ${jsonData.length - 1} rows to process`);

      // Procesar datos
      const result = await this.processExcelData(jsonData);

      this.logger.log(
        `Import completed: ${result.imported} imported, ${result.errors.length} errors`,
      );

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      this.logger.error(`Import failed: ${errorMessage}`);
      throw error;
    }
  }

  async importFromCsv(filePath: string): Promise<ImportResult> {
    try {
      this.logger.log(`Starting UNSPSC import from CSV: ${filePath}`);

      const csvData = fs.readFileSync(filePath, 'utf8');
      const lines = csvData.split('\n').filter((line) => line.trim());

      this.logger.log(`Found ${lines.length - 1} rows to process`);

      const result = await this.processCsvData(lines);

      this.logger.log(
        `Import completed: ${result.imported} imported, ${result.errors.length} errors`,
      );

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      this.logger.error(`CSV import failed: ${errorMessage}`);
      throw error;
    }
  }

  private async processExcelData(data: unknown[]): Promise<ImportResult> {
    const errors: Array<{ row: any; error: string }> = [];
    let imported = 0;

    // Asumir que la primera fila son headers
    const headers = data[0] as string[];
    const rows = data.slice(1);

    this.logger.log(`Headers detected: ${headers.join(', ')}`);

    // Procesar en lotes para mejor performance
    const batchSize = 1000;

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const batchEntities: Unspsc[] = [];

      for (const row of batch) {
        try {
          const unspscData = this.mapRowToUnspsc(row as unknown[], headers);
          if (unspscData) {
            const entity = this.unspscRepository.create(unspscData);
            batchEntities.push(entity);
          }
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error ? error.message : 'Unknown error';
          errors.push({ row, error: errorMessage });
        }
      }

      if (batchEntities.length > 0) {
        await this.unspscRepository.save(batchEntities);
        imported += batchEntities.length;
        this.logger.log(
          `Batch ${i / batchSize + 1} completed: ${batchEntities.length} imported`,
        );
      }
    }

    return { imported, errors };
  }

  private async processCsvData(lines: string[]): Promise<ImportResult> {
    const errors: Array<{ row: any; error: string }> = [];
    let imported = 0;

    // ELIMINAR la primera fila que es descriptiva
    const dataLines = lines.filter((line) => {
      // Filtrar filas que parecen ser datos (tienen números de código)
      return (
        line.match(/\d{6,8}/) &&
        !line.includes('traducci') &&
        !line.includes('castellano')
      );
    });

    console.log(`📊 Filas después de filtrar: ${dataLines.length}`);

    // Buscar headers automáticamente - asumir estructura común
    let headers: string[] = [];
    let startIndex = 0;

    // Buscar la fila que tiene los headers reales
    for (let i = 0; i < Math.min(10, dataLines.length); i++) {
      const line = dataLines[i];
      if (line.includes('Código') || line.includes('Nombre')) {
        headers = line.split(',').map((h) => h.trim());
        startIndex = i + 1;
        console.log(`✅ Headers encontrados: ${headers.join(' | ')}`);
        break;
      }
    }

    // Si no encontramos headers, usar estructura por defecto
    if (headers.length === 0) {
      headers = ['Código', 'Nombre', 'Nivel', 'Padre'];
      console.log('⚠️ Usando headers por defecto');
    }

    const rows = dataLines.slice(startIndex);
    console.log(`📝 Procesando ${rows.length} filas de datos...`);

    const batchSize = 1000;

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const batchEntities: Unspsc[] = [];

      for (const row of batch) {
        try {
          const rowData = row
            .split(',')
            .map((cell) => cell.trim().replace(/"/g, ''));
          const unspscData = this.mapRowToUnspsc(rowData, headers);
          if (unspscData) {
            const entity = this.unspscRepository.create(unspscData);
            batchEntities.push(entity);
          }
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error ? error.message : 'Unknown error';
          errors.push({ row, error: errorMessage });
        }
      }

      if (batchEntities.length > 0) {
        await this.unspscRepository.save(batchEntities);
        imported += batchEntities.length;
        console.log(
          `✅ Lote ${i / batchSize + 1} completado: ${batchEntities.length} importados`,
        );
      }
    }

    return { imported, errors };
  }

  private mapRowToUnspsc(
    row: unknown[],
    headers: string[],
  ): UnspscImportData | null {
    if (!row || row.length === 0) return null;

    // Mapeo más flexible para diferentes estructuras
    const code = this.getCellValue(row, headers, [
      'Código Producto',
      'Código Clase',
      'Código',
      'Code',
      'UNSPSC',
      'Código UNSPSC',
      'Codigo',
      'codigo',
    ]);

    const name = this.getCellValue(row, headers, [
      'Nombre Producto',
      'Nombre Clase',
      'Nombre',
      'Name',
      'Description',
      'Descripción',
      'descripcion',
      'nombre',
    ]);

    if (!code || !name) {
      console.log(`❌ Fila sin código o nombre: ${row.join(' | ')}`);
      throw new Error(
        `Campos requeridos faltantes: código=${code}, nombre=${name}`,
      );
    }

    // Limpiar y validar código
    const cleanCode = code.toString().replace(/\D/g, '').padStart(8, '0');
    if (cleanCode.length !== 8) {
      throw new Error(`Código inválido: ${code} -> ${cleanCode}`);
    }

    // Determinar nivel
    const level = this.determineLevel(cleanCode);

    // Determinar parent
    const parentCode = this.determineParentCode(cleanCode, level);

    console.log(`✅ Mapeado: ${cleanCode} - ${name} - ${level}`);

    return {
      code: cleanCode,
      name: name,
      level,
      parentCode: parentCode || undefined,
    };
  }

  private getCellValue(
    row: unknown[],
    headers: string[],
    possibleNames: string[],
  ): string | null {
    for (const name of possibleNames) {
      const index = headers.findIndex(
        (h) => h && h.toLowerCase().includes(name.toLowerCase()),
      );
      if (
        index !== -1 &&
        index < row.length &&
        row[index] !== undefined &&
        row[index] !== null
      ) {
        // ✅ CORREGIDO: Verificación de tipo antes de convertir a string
        const cellValue = row[index];
        let value: string;

        if (typeof cellValue === 'string') {
          value = cellValue.trim();
        } else if (
          typeof cellValue === 'number' ||
          typeof cellValue === 'boolean'
        ) {
          value = String(cellValue).trim();
        } else {
          // Si es un objeto u otro tipo, saltar esta celda
          continue;
        }

        if (
          value &&
          value !== '' &&
          value !== 'null' &&
          value !== 'undefined'
        ) {
          return value;
        }
      }
    }

    // Si no encontramos en headers, buscar en cualquier columna
    for (let i = 0; i < row.length; i++) {
      const cellValue = row[i];
      let value: string;

      if (typeof cellValue === 'string') {
        value = cellValue.trim();
      } else if (typeof cellValue === 'number') {
        value = String(cellValue).trim();
      } else {
        continue;
      }

      if (value && value.match(/^\d{6,8}$/)) {
        return value; // Es probablemente el código
      }
    }

    return null;
  }

  private determineLevel(
    code: string,
  ): 'segment' | 'family' | 'class' | 'commodity' {
    const cleanCode = String(code).padStart(8, '0');

    // Lógica basada en estructura UNSPSC estándar
    if (cleanCode.endsWith('000000')) return 'segment';
    if (cleanCode.endsWith('0000')) return 'family';
    if (cleanCode.endsWith('00')) return 'class';
    return 'commodity';
  }

  private determineParentCode(code: string, level: string): string | null {
    const cleanCode = String(code).padStart(8, '0');

    if (level === 'segment') return null;

    if (level === 'family') {
      return cleanCode.substring(0, 2) + '000000';
    }

    if (level === 'class') {
      return cleanCode.substring(0, 4) + '0000';
    }

    if (level === 'commodity') {
      return cleanCode.substring(0, 6) + '00';
    }

    return null;
  }

  async clearDatabase(): Promise<void> {
    this.logger.log('Clearing UNSPSC database...');
    await this.unspscRepository.clear();
    this.logger.log('UNSPSC database cleared');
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

  // Método para probar con datos de ejemplo
  async testWithSampleData(): Promise<void> {
    const sampleData: UnspscImportData[] = [
      {
        code: '10000000',
        name: 'Material Vivo Vegetal y Animal',
        level: 'segment',
      },
      {
        code: '10100000',
        name: 'Animales vivos',
        level: 'family',
        parentCode: '10000000',
      },
      {
        code: '10101500',
        name: 'Animales de granja',
        level: 'class',
        parentCode: '10100000',
      },
      {
        code: '10101501',
        name: 'Gatos',
        level: 'commodity',
        parentCode: '10101500',
      },
      {
        code: '10101502',
        name: 'Perros',
        level: 'commodity',
        parentCode: '10101500',
      },
    ];

    await this.unspscRepository.save(sampleData);
    this.logger.log('Sample data imported successfully');
  }
}
