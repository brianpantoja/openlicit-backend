import { Controller, Post, Get, Put, Delete, Body, UseGuards } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { JwtAuthGuard } from 'src/modules/auth/jwt-auth.guard';
import { User } from 'src/modules/auth/user.decorator';

@Controller('company')
@UseGuards(JwtAuthGuard)
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  // Obtener la empresa del usuario logueado
  @Get('me')
  async getMyCompany(@User('userId') userId: number) {
    return this.companyService.findByOwner(userId);
  }

  // Crear empresa
  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @User('userId') userId: number) {
    return this.companyService.create(createCompanyDto, userId);
  }

  // Ver la empresa del usuario (similar a getMyCompany)
  @Get()
  findOne(@User('userId') userId: number) {
    return this.companyService.findByOwner(userId);
  }

  // Actualizar empresa
  @Put()
  update(@Body() updateCompanyDto: UpdateCompanyDto, @User('userId') userId: number) {
    return this.companyService.update(userId, updateCompanyDto);
  }

  // Eliminar empresa
  @Delete()
  remove(@User('userId') userId: number) {
    return this.companyService.remove(userId);
  }
}
