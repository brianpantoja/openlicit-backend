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
import { CreateCompanyLocationDto } from './dto/create-company-location.dto';
import { CreateCompanySectorDto } from './dto/create-company-sector.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

interface AuthRequest extends Request {
  user: { userId: number };
}

@Controller('company')
@UseGuards(AuthGuard('jwt'))
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  // Obtener la empresa del usuario logueado
  @Get('me')
  async getMyCompany(@Req() req: AuthRequest) {
    return this.companyService.findByOwner(req.user.userId);
  }

  // Crear empresa
  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @Req() req: AuthRequest) {
    return this.companyService.create(createCompanyDto, req.user.userId);
  }

  // Actualizar empresa
  @Put()
  update(@Body() updateCompanyDto: UpdateCompanyDto, @Req() req: AuthRequest) {
    return this.companyService.update(req.user.userId, updateCompanyDto);
  }

  // 🔹 Actualizar o registrar ubicación de la empresa
  @Put('location')
  updateLocation(
    @Body() locationDto: CreateCompanyLocationDto,
    @Req() req: AuthRequest,
  ) {
    return this.companyService.setLocation(req.user.userId, locationDto);
  }

  // 🔹 Actualizar documentos CON CAMPOS ESPECÍFICOS PARA CADA ARCHIVO
  @Put('documents')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'rutFile', maxCount: 1 },
      { name: 'chamberCommerceFile', maxCount: 1 },
      { name: 'managerIdFile', maxCount: 1 },
    ]),
  )
  updateDocuments(
    @UploadedFiles()
    files: {
      rutFile?: Express.Multer.File[];
      chamberCommerceFile?: Express.Multer.File[];
      managerIdFile?: Express.Multer.File[];
    },
    @Req() req: AuthRequest,
  ) {
    return this.companyService.setDocuments(req.user.userId, files);
  }

  // 🔹 Actualizar o registrar sectores y actividades de la empresa
  @Put('sectors')
  updateSectors(
    @Body() sectorDto: CreateCompanySectorDto | CreateCompanySectorDto[],
    @Req() req: AuthRequest,
  ) {
    return this.companyService.setSectors(req.user.userId, sectorDto);
  }
}
