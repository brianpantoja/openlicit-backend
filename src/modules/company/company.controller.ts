// src/modules/company/company.controller.ts
import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UpdateCompanyDocumentsDto } from './dto/update-company-documents.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

interface AuthRequest extends Request {
  user: { userId: number };
}

@Controller('company')
@UseGuards(AuthGuard('jwt'))
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  // ✅ OBTENER LA EMPRESA DEL USUARIO LOGUEADO
  @Get('me')
  async getMyCompany(@Req() req: AuthRequest) {
    return this.companyService.findByOwner(req.user.userId);
  }

  // ✅ CREAR EMPRESA
  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @Req() req: AuthRequest) {
    return this.companyService.create(createCompanyDto, req.user.userId);
  }

  // ✅ ACTUALIZAR EMPRESA (INFORMACIÓN GENERAL)
  @Put()
  update(@Body() updateCompanyDto: UpdateCompanyDto, @Req() req: AuthRequest) {
    return this.companyService.update(req.user.userId, updateCompanyDto);
  }

  // ✅ ACTUALIZAR DOCUMENTOS (ACTUALIZADO CON NUEVA ESTRUCTURA)
  @Put('documents')
  @UseInterceptors(
    FileFieldsInterceptor([
      // Documentos Legales
      { name: 'legalDocument1', maxCount: 1 },
      { name: 'legalDocument2', maxCount: 1 },
      { name: 'legalDocument3', maxCount: 1 },

      // Documentos Financieros
      { name: 'financialDocument1', maxCount: 1 },
      { name: 'financialDocument2', maxCount: 1 },
      { name: 'financialDocument3', maxCount: 1 },

      // Documentos Técnicos
      { name: 'technicalDocument1', maxCount: 1 },
      { name: 'technicalDocument2', maxCount: 1 },
      { name: 'technicalDocument3', maxCount: 1 },
    ]),
  )
  updateDocuments(
    @UploadedFiles()
    files: UpdateCompanyDocumentsDto,
    @Req() req: AuthRequest,
  ) {
    return this.companyService.setDocuments(req.user.userId, files);
  }
}
