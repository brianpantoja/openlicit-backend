import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto, ownerId: number): Promise<Company> {
    const company = this.companyRepository.create({
      ...createCompanyDto,
      ownerId,
    });
    return this.companyRepository.save(company);
  }

  async findByOwner(ownerId: number): Promise<Company | null> {
    return this.companyRepository.findOne({ where: { ownerId } });
  }

  async update(ownerId: number, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    // Solo actualizamos los campos que realmente vienen del DTO
    const fieldsToUpdate = [
      'name',
      'sector',
      'razonSocial',
      'identificadorTributario',
      'tipoEmpresa',
      'fechaConstitucion',
      'nit',
      'status',
      'minContractValue',
      'maxContractValue',
    ];

    fieldsToUpdate.forEach(field => {
      if (updateCompanyDto[field] !== undefined) {
        company[field] = updateCompanyDto[field];
      }
    });

    return this.companyRepository.save(company);
  }

  async remove(ownerId: number): Promise<void> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');
    await this.companyRepository.remove(company);
  }
}
