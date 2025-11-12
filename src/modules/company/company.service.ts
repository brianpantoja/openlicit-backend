// src/modules/company/company.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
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

  // ✅ CREAR EMPRESA BASE
  async create(
    createCompanyDto: CreateCompanyDto,
    ownerId: number,
  ): Promise<Company> {
    const company = this.companyRepository.create({
      ...createCompanyDto,
      constitutionDate: new Date(createCompanyDto.constitutionDate),
      owner: { id: ownerId },
    });
    return this.companyRepository.save(company);
  }

  // ✅ BUSCAR EMPRESA POR DUEÑO
  async findByOwner(ownerId: number): Promise<Company | null> {
    return this.companyRepository.findOne({
      where: { owner: { id: ownerId } },
      relations: ['documents'],
    });
  }

  // ✅ ACTUALIZAR EMPRESA BASE (CORREGIDO - PROBLEMA DE TIPOS)
  async update(
    ownerId: number,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    // ✅ CORREGIDO: Manejo explícito de constitutionDate
    const { constitutionDate, ...restData } = updateCompanyDto;

    // Aplicar los campos que no son constitutionDate
    Object.assign(company, restData);

    // Manejar constitutionDate por separado si viene
    if (constitutionDate) {
      company.constitutionDate = new Date(constitutionDate);
    }

    return this.companyRepository.save(company);
  }

  // ✅ ACTUALIZAR DOCUMENTOS (CORREGIDO - PROBLEMA DE TIPOS)
  async setDocuments(
    ownerId: number,
    files: UpdateCompanyDocumentsDto,
  ): Promise<CompanyDocuments> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    const documentUrls = this.processUploadedFiles(files);

    let documents = await this.documentsRepository.findOne({
      where: { company: { id: company.id } },
    });

    if (!documents) {
      documents = this.documentsRepository.create({
        ...documentUrls,
        company,
      });
    } else {
      // ✅ CORREGIDO: Type-safe property assignment
      this.updateDocumentProperties(documents, documentUrls);
    }

    return this.documentsRepository.save(documents);
  }

  // ✅ NUEVO MÉTODO PARA ACTUALIZAR PROPIEDADES DE DOCUMENTOS (TYPE-SAFE)
  private updateDocumentProperties(
    documents: CompanyDocuments,
    documentUrls: DocumentUrls,
  ): void {
    // Documentos Legales
    if (documentUrls.legalDocument1Url)
      documents.legalDocument1Url = documentUrls.legalDocument1Url;
    if (documentUrls.legalDocument2Url)
      documents.legalDocument2Url = documentUrls.legalDocument2Url;
    if (documentUrls.legalDocument3Url)
      documents.legalDocument3Url = documentUrls.legalDocument3Url;

    // Documentos Financieros
    if (documentUrls.financialDocument1Url)
      documents.financialDocument1Url = documentUrls.financialDocument1Url;
    if (documentUrls.financialDocument2Url)
      documents.financialDocument2Url = documentUrls.financialDocument2Url;
    if (documentUrls.financialDocument3Url)
      documents.financialDocument3Url = documentUrls.financialDocument3Url;

    // Documentos Técnicos
    if (documentUrls.technicalDocument1Url)
      documents.technicalDocument1Url = documentUrls.technicalDocument1Url;
    if (documentUrls.technicalDocument2Url)
      documents.technicalDocument2Url = documentUrls.technicalDocument2Url;
    if (documentUrls.technicalDocument3Url)
      documents.technicalDocument3Url = documentUrls.technicalDocument3Url;
  }

  // ✅ PROCESAR ARCHIVOS SUBIDOS
  private processUploadedFiles(files: UpdateCompanyDocumentsDto): DocumentUrls {
    const uploadsDir = path.join(process.cwd(), 'uploads');

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const documentUrls: DocumentUrls = {};

    try {
      // PROCESAR DOCUMENTOS LEGALES
      this.processDocumentCategory(files, documentUrls, 'legalDocument', 3);

      // PROCESAR DOCUMENTOS FINANCIEROS
      this.processDocumentCategory(files, documentUrls, 'financialDocument', 3);

      // PROCESAR DOCUMENTOS TÉCNICOS
      this.processDocumentCategory(files, documentUrls, 'technicalDocument', 3);

      return documentUrls;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      throw new InternalServerErrorException(
        `Error al guardar archivos: ${errorMessage}`,
      );
    }
  }

  // ✅ MÉTODO PARA PROCESAR CATEGORÍAS DE DOCUMENTOS
  private processDocumentCategory(
    files: UpdateCompanyDocumentsDto,
    documentUrls: DocumentUrls,
    prefix: string,
    count: number,
  ): void {
    for (let i = 1; i <= count; i++) {
      const fileKey = `${prefix}${i}` as keyof UpdateCompanyDocumentsDto;
      const urlKey = `${prefix}${i}Url` as keyof DocumentUrls;

      const fileArray = files[fileKey];
      if (fileArray && fileArray[0]) {
        documentUrls[urlKey] = this.saveFile(fileArray[0], `${prefix}${i}`);
      }
    }
  }

  // ✅ MÉTODO AUXILIAR PARA GUARDAR ARCHIVOS
  private saveFile(file: Express.Multer.File, prefix: string): string {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    const fileName = `${prefix}-${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, file.buffer);
    return `http://localhost:3001/uploads/${fileName}`;
  }
}
