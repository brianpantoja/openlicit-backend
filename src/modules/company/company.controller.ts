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
  UsePipes,
  ValidationPipe,
  BadRequestException,
  InternalServerErrorException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UpdateCompanyDocumentsDto } from './dto/update-company-documents.dto';

interface AuthRequest extends Request {
  user: { userId: number };
}

@Controller('company')
@UseGuards(AuthGuard('jwt'))
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get('me')
  async getMyCompany(@Req() req: AuthRequest) {
    try {
      console.log('👤 Obteniendo compañía para usuario:', req.user.userId);
      const company = await this.companyService.findByOwner(req.user.userId);
      return company;
    } catch (error) {
      console.error('❌ Error al obtener compañía:', error);
      throw new InternalServerErrorException('Error al obtener la compañía');
    }
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @Req() req: AuthRequest,
  ) {
    try {
      console.log('📥 Creando compañía para usuario:', req.user.userId);
      const result = await this.companyService.create(
        createCompanyDto,
        req.user.userId,
      );
      return {
        success: true,
        data: result,
        message: 'Compañía creada exitosamente',
      };
    } catch (error) {
      console.error('❌ Error al crear compañía:', error);

      // ✅ CORREGIDO: Manejo type-safe de errores
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new BadRequestException('Error al crear la compañía');
    }
  }

  @Put()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async update(
    @Body() updateCompanyDto: UpdateCompanyDto,
    @Req() req: AuthRequest,
  ) {
    try {
      console.log('📥 Actualizando compañía para usuario:', req.user.userId);
      const result = await this.companyService.update(
        req.user.userId,
        updateCompanyDto,
      );
      return {
        success: true,
        data: result,
        message: 'Compañía actualizada exitosamente',
      };
    } catch (error) {
      console.error('❌ Error al actualizar compañía:', error);

      // ✅ CORREGIDO: Manejo type-safe de errores
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new BadRequestException('Error al actualizar la compañía');
    }
  }

  @Put('documents')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'legalDocument1', maxCount: 1 },
      { name: 'legalDocument2', maxCount: 1 },
      { name: 'legalDocument3', maxCount: 1 },
      { name: 'financialDocument1', maxCount: 1 },
      { name: 'financialDocument2', maxCount: 1 },
      { name: 'financialDocument3', maxCount: 1 },
      { name: 'technicalDocument1', maxCount: 1 },
      { name: 'technicalDocument2', maxCount: 1 },
      { name: 'technicalDocument3', maxCount: 1 },
    ]),
  )
  async updateDocuments(
    @UploadedFiles() files: UpdateCompanyDocumentsDto,
    @Req() req: AuthRequest,
  ) {
    try {
      console.log('📥 Actualizando documentos para usuario:', req.user.userId);
      const result = await this.companyService.setDocuments(
        req.user.userId,
        files,
      );
      return {
        success: true,
        data: result,
        message: 'Documentos actualizados exitosamente',
      };
    } catch (error) {
      console.error('❌ Error al actualizar documentos:', error);

      // ✅ CORREGIDO: Manejo type-safe de errores
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new BadRequestException('Error al actualizar documentos');
    }
  }
}
