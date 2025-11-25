import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyDocuments } from './entities/company-documents.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UpdateCompanyDocumentsDto } from './dto/update-company-documents.dto';
import * as fs from 'fs';
import * as path from 'path';

interface DocumentUrls {
  legalDocument1Url?: string;
  legalDocument2Url?: string;
  legalDocument3Url?: string;
  financialDocument1Url?: string;
  financialDocument2Url?: string;
  financialDocument3Url?: string;
  technicalDocument1Url?: string;
  technicalDocument2Url?: string;
  technicalDocument3Url?: string;
}

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,

    @InjectRepository(CompanyDocuments)
    private documentsRepository: Repository<CompanyDocuments>,
  ) {}

  async create(
    createCompanyDto: CreateCompanyDto,
    ownerId: number,
  ): Promise<Company> {
    console.log('🔧 Creando compañía para usuario:', ownerId);

    // Verificar si el usuario ya tiene una compañía
    const existingCompany = await this.findByOwner(ownerId);
    if (existingCompany) {
      throw new ConflictException(
        'El usuario ya tiene una compañía registrada',
      );
    }

    // Verificar si el NIT ya existe
    const existingNit = await this.companyRepository.findOne({
      where: { nit: createCompanyDto.nit },
    });
    if (existingNit) {
      throw new ConflictException('El NIT ya está registrado');
    }

    try {
      const constitutionDate = new Date(createCompanyDto.constitutionDate);
      const yearsOfExperience =
        this.calculateYearsOfExperience(constitutionDate);

      const company = this.companyRepository.create({
        ...createCompanyDto,
        constitutionDate,
        yearsOfExperience,
        proponentType: createCompanyDto.proponentType || 'juridica',
        documentsChecklist: createCompanyDto.documentsChecklist || {},
        owner: { id: ownerId },
        documents: this.documentsRepository.create({}),
      });

      const savedCompany = await this.companyRepository.save(company);
      console.log('✅ Compañía creada exitosamente:', savedCompany.id);

      return savedCompany;
    } catch (error) {
      console.error('❌ Error al crear compañía:', error);
      throw new InternalServerErrorException('Error al crear la compañía');
    }
  }

  async findByOwner(ownerId: number): Promise<Company | null> {
    return this.companyRepository.findOne({
      where: { owner: { id: ownerId } },
      relations: ['documents'],
    });
  }

  async update(
    ownerId: number,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    console.log('🔧 Actualizando compañía para usuario:', ownerId);

    const company = await this.findByOwner(ownerId);
    if (!company) {
      throw new NotFoundException('Compañía no encontrada');
    }

    try {
      // Si se actualiza el NIT, verificar que no esté en uso
      if (updateCompanyDto.nit && updateCompanyDto.nit !== company.nit) {
        const existingNit = await this.companyRepository.findOne({
          where: { nit: updateCompanyDto.nit },
        });
        if (existingNit) {
          throw new ConflictException('El NIT ya está registrado');
        }
      }
      if (updateCompanyDto.documentsChecklist) {
        company.documentsChecklist = {
          ...company.documentsChecklist,
          ...updateCompanyDto.documentsChecklist,
        };
      }
      if (updateCompanyDto.proponentType) {
        company.proponentType = updateCompanyDto.proponentType;
      }
      // Actualizar campos
      Object.assign(company, updateCompanyDto);

      // Recalcular años de experiencia si se actualiza la fecha
      if (updateCompanyDto.constitutionDate) {
        company.constitutionDate = new Date(updateCompanyDto.constitutionDate);
        company.yearsOfExperience = this.calculateYearsOfExperience(
          company.constitutionDate,
        );
      }

      const updatedCompany = await this.companyRepository.save(company);
      console.log('✅ Compañía actualizada exitosamente:', updatedCompany.id);

      return updatedCompany;
    } catch (error) {
      console.error('❌ Error al actualizar compañía:', error);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error al actualizar la compañía');
    }
  }

  async setDocuments(
    ownerId: number,
    files: UpdateCompanyDocumentsDto,
  ): Promise<CompanyDocuments> {
    console.log('🔧 Actualizando documentos para usuario:', ownerId);

    const company = await this.findByOwner(ownerId);
    if (!company) {
      throw new NotFoundException('Compañía no encontrada');
    }

    try {
      const documentUrls = this.processUploadedFiles(files);

      let documents = company.documents;
      if (!documents) {
        documents = this.documentsRepository.create({
          ...documentUrls,
          company,
        });
      } else {
        if (documentUrls.legalDocument1Url)
          documents.legalDocument1Url = documentUrls.legalDocument1Url;
        if (documentUrls.legalDocument2Url)
          documents.legalDocument2Url = documentUrls.legalDocument2Url;
        if (documentUrls.legalDocument3Url)
          documents.legalDocument3Url = documentUrls.legalDocument3Url;
        if (documentUrls.financialDocument1Url)
          documents.financialDocument1Url = documentUrls.financialDocument1Url;
        if (documentUrls.financialDocument2Url)
          documents.financialDocument2Url = documentUrls.financialDocument2Url;
        if (documentUrls.financialDocument3Url)
          documents.financialDocument3Url = documentUrls.financialDocument3Url;
        if (documentUrls.technicalDocument1Url)
          documents.technicalDocument1Url = documentUrls.technicalDocument1Url;
        if (documentUrls.technicalDocument2Url)
          documents.technicalDocument2Url = documentUrls.technicalDocument2Url;
        if (documentUrls.technicalDocument3Url)
          documents.technicalDocument3Url = documentUrls.technicalDocument3Url;
      }

      const savedDocuments = await this.documentsRepository.save(documents);
      console.log('✅ Documentos actualizados exitosamente');

      return savedDocuments;
    } catch (error) {
      console.error('❌ Error al actualizar documentos:', error);
      throw new InternalServerErrorException('Error al actualizar documentos');
    }
  }

  private calculateYearsOfExperience(constitutionDate: Date): number {
    const today = new Date();
    const constitution = new Date(constitutionDate);

    let years = today.getFullYear() - constitution.getFullYear();

    const monthDiff = today.getMonth() - constitution.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < constitution.getDate())
    ) {
      years--;
    }

    return Math.max(0, years);
  }

  private processUploadedFiles(files: UpdateCompanyDocumentsDto): DocumentUrls {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'companies');

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const documentUrls: DocumentUrls = {};

    try {
      // Procesar cada categoría de documentos
      ['legalDocument', 'financialDocument', 'technicalDocument'].forEach(
        (prefix) => {
          for (let i = 1; i <= 3; i++) {
            const fileKey = `${prefix}${i}` as keyof UpdateCompanyDocumentsDto;
            const urlKey = `${prefix}${i}Url` as keyof DocumentUrls;

            const fileArray = files[fileKey];
            if (fileArray && fileArray[0]) {
              const fileUrl = this.saveFile(fileArray[0], `${prefix}${i}`);
              documentUrls[urlKey] = fileUrl;
            }
          }
        },
      );

      return documentUrls;
    } catch (error) {
      console.error('❌ Error al procesar archivos:', error);
      throw new InternalServerErrorException('Error al procesar archivos');
    }
  }

  private saveFile(file: Express.Multer.File, prefix: string): string {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'companies');
    const fileName = `${prefix}-${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, file.buffer);
    return `/uploads/companies/${fileName}`;
  }
}
