// src/modules/unspsc/controllers/unspsc-import.controller.ts
import {
  Controller,
  Post,
  Get,
  UseInterceptors,
  UploadedFile,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UnspscImportService } from './unspsc-import.service';
import { diskStorage } from 'multer';
import * as path from 'path';

@Controller('unspsc/import')
/* @UseGuards(AuthGuard('jwt')) */
export class UnspscImportController {
  constructor(private readonly unspscImportService: UnspscImportService) {}

  @Post('excel')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/unspsc',
        filename: (req, file, cb) => {
          const uniqueName = `unspsc-import-${Date.now()}${path.extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (
          file.mimetype.includes('excel') ||
          file.mimetype.includes('spreadsheet') ||
          file.originalname.endsWith('.xlsx') ||
          file.originalname.endsWith('.xls')
        ) {
          cb(null, true);
        } else {
          cb(new Error('Only Excel files are allowed'), false);
        }
      },
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    }),
  )
  async importExcel(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ imported: number; errors: Array<{ row: any; error: string }> }> {
    if (!file) {
      throw new HttpException('No file uploaded', HttpStatus.BAD_REQUEST);
    }
    return this.unspscImportService.importFromExcel(file.path);
  }

  @Post('csv')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/unspsc',
        filename: (req, file, cb) => {
          const uniqueName = `unspsc-import-${Date.now()}${path.extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (
          file.mimetype.includes('csv') ||
          file.originalname.endsWith('.csv')
        ) {
          cb(null, true);
        } else {
          cb(new Error('Only CSV files are allowed'), false);
        }
      },
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    }),
  )
  async importCsv(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ imported: number; errors: Array<{ row: any; error: string }> }> {
    if (!file) {
      throw new HttpException('No file uploaded', HttpStatus.BAD_REQUEST);
    }
    return this.unspscImportService.importFromCsv(file.path);
  }

  @Post('clear')
  async clearDatabase(): Promise<void> {
    return this.unspscImportService.clearDatabase();
  }

  @Post('test-data')
  async testData(): Promise<void> {
    return this.unspscImportService.testWithSampleData();
  }

  @Get('stats')
  async getStats(): Promise<{ total: number; byLevel: any }> {
    return this.unspscImportService.getImportStats();
  }
}
