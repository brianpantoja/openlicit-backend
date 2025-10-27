import { 
  Controller, 
  Post, 
  Get, 
  Put, 
  Body, 
  UseGuards, 
  Req, 
  UseInterceptors,
  UploadedFiles 
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express'; // ✅ CAMBIADO
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CreateCompanyLocationDto } from './dto/create-company-location.dto';
import { CreateCompanyDocumentsDto } from './dto/create-company-documents.dto';
import { CreateCompanySectorDto } from './dto/create-company-sector.dto';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/modules/auth/user.decorator';
import type { Request } from 'express';

@Controller('company')
@UseGuards(AuthGuard('jwt'))
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  // Obtener la empresa del usuario logueado
  @Get('me')
  async getMyCompany(@User('userId') userId: number, @Req() req: Request) {
    return this.companyService.findByOwner(userId);
  }

  // Crear empresa
  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @User('userId') userId: number, @Req() req: Request) {
    return this.companyService.create(createCompanyDto, userId);
  }

  // Actualizar empresa
  @Put()
  update(@Body() updateCompanyDto: UpdateCompanyDto, @User('userId') userId: number, @Req() req: Request) {
    return this.companyService.update(userId, updateCompanyDto);
  }

  // 🔹 Actualizar o registrar ubicación de la empresa
  @Put('location')
  updateLocation(
    @Body() locationDto: CreateCompanyLocationDto,
    @User('userId') userId: number,
    @Req() req: Request
  ) {
    return this.companyService.setLocation(userId, locationDto);
  }

  // 🔹 Actualizar documentos CON CAMPOS ESPECÍFICOS PARA CADA ARCHIVO
  @Put('documents')
@UseInterceptors(FileFieldsInterceptor([
  { name: 'rutFile', maxCount: 1 },
  { name: 'camaraComercioFile', maxCount: 1 },
  { name: 'cedulaRepresentanteFile', maxCount: 1 },
]))
updateDocuments(
  @UploadedFiles() files: {
    rutFile?: Express.Multer.File[],
    camaraComercioFile?: Express.Multer.File[],
    cedulaRepresentanteFile?: Express.Multer.File[],
  },
  @User('userId') userId: number,
) {
  console.log('📁 ARCHIVOS RECIBIDOS EN BACKEND:');
  console.log('User ID:', userId);
  
  if (files.rutFile && files.rutFile[0]) {
    console.log('✅ RUT File:', files.rutFile[0].originalname, files.rutFile[0].size + ' bytes');
  } else {
    console.log('❌ RUT File: No recibido');
  }
  
  if (files.camaraComercioFile && files.camaraComercioFile[0]) {
    console.log('✅ Cámara Comercio File:', files.camaraComercioFile[0].originalname, files.camaraComercioFile[0].size + ' bytes');
  } else {
    console.log('❌ Cámara Comercio File: No recibido');
  }
  
  if (files.cedulaRepresentanteFile && files.cedulaRepresentanteFile[0]) {
    console.log('✅ Cédula Representante File:', files.cedulaRepresentanteFile[0].originalname, files.cedulaRepresentanteFile[0].size + ' bytes');
  } else {
    console.log('❌ Cédula Representante File: No recibido');
  }

  return this.companyService.setDocuments(userId, files);
}
  // 🔹 Actualizar o registrar sectores y actividades de la empresa
  @Put('sectors')
  updateSectors(
    @Body() sectorDto: CreateCompanySectorDto | CreateCompanySectorDto[], 
    @User('userId') userId: number,
    @Req() req: Request
  ) {
    return this.companyService.setSectors(userId, sectorDto);
  }
  
}