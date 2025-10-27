import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyLocation } from './entities/company-location.entity';
import { CompanyDocuments } from './entities/company-documents.entity';
import { CompanySector } from './entities/company-sector.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CreateCompanyLocationDto } from './dto/create-company-location.dto';
import { CreateCompanyDocumentsDto } from './dto/create-company-documents.dto';
import { CreateCompanySectorDto } from './dto/create-company-sector.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,

    @InjectRepository(CompanyLocation)
    private locationRepository: Repository<CompanyLocation>,

    @InjectRepository(CompanyDocuments)
    private documentsRepository: Repository<CompanyDocuments>,

    @InjectRepository(CompanySector)
    private sectorRepository: Repository<CompanySector>,
  ) {}

  // Crear empresa base
  async create(
    createCompanyDto: CreateCompanyDto,
    ownerId: number,
  ): Promise<Company> {
    const company = this.companyRepository.create({
      ...createCompanyDto,
      owner: { id: ownerId },
    });
    return this.companyRepository.save(company);
  }

  // Buscar empresa por dueño
  async findByOwner(ownerId: number): Promise<Company | null> {
    return this.companyRepository.findOne({
      where: { owner: { id: ownerId } },
      relations: ['location', 'documents', 'sectors'],
    });
  }

  // Actualizar empresa base
  async update(
    ownerId: number,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    Object.assign(company, updateCompanyDto);
    return this.companyRepository.save(company);
  }

  // 🔹 Establecer o actualizar ubicación
  async setLocation(
    ownerId: number,
    locationDto: CreateCompanyLocationDto,
  ): Promise<CompanyLocation> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    let location = await this.locationRepository.findOne({
      where: { company: { id: company.id } },
    });

    if (!location) {
      location = this.locationRepository.create({
        ...locationDto,
        company,
      });
    } else {
      Object.assign(location, locationDto);
    }

    return this.locationRepository.save(location);
  }

  // 🔹 Establecer o actualizar documentos CON ARCHIVOS ESPECÍFICOS
  async setDocuments(
    ownerId: number,
    files: {
      rutFile?: Express.Multer.File[],
      camaraComercioFile?: Express.Multer.File[],
      cedulaRepresentanteFile?: Express.Multer.File[],
    }
  ): Promise<CompanyDocuments> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    // ✅ SUBIDA REAL DE ARCHIVOS CON CAMPOS ESPECÍFICOS
    const documentUrls = await this.processUploadedFiles(files);
    
    let documents = await this.documentsRepository.findOne({
      where: { company: { id: company.id } },
    });

    if (!documents) {
      documents = this.documentsRepository.create({
        rutUrl: documentUrls.rutUrl,
        camaraComercioUrl: documentUrls.camaraComercioUrl,
        cedulaRepresentanteUrl: documentUrls.cedulaRepresentanteUrl,
        company,
      });
    } else {
      // ✅ Solo actualizar los archivos que se enviaron
      if (documentUrls.rutUrl) documents.rutUrl = documentUrls.rutUrl;
      if (documentUrls.camaraComercioUrl) documents.camaraComercioUrl = documentUrls.camaraComercioUrl;
      if (documentUrls.cedulaRepresentanteUrl) documents.cedulaRepresentanteUrl = documentUrls.cedulaRepresentanteUrl;
    }

    return this.documentsRepository.save(documents);
  }

  // ✅ MÉTODO ACTUALIZADO PARA ARCHIVOS ESPECÍFICOS
  private async processUploadedFiles(files: {
    rutFile?: Express.Multer.File[],
    camaraComercioFile?: Express.Multer.File[],
    cedulaRepresentanteFile?: Express.Multer.File[],
  }): Promise<any> {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    
    // Crear directorio si no existe
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const documentUrls: any = {};

    try {
      // ✅ PROCESAR RUT FILE
      if (files.rutFile && files.rutFile[0]) {
        const rutFile = files.rutFile[0];
        const fileName = `rut-${Date.now()}-${rutFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);
        
        fs.writeFileSync(filePath, rutFile.buffer);
        documentUrls.rutUrl = `http://localhost:3001/uploads/${fileName}`;
      }

      // ✅ PROCESAR CÁMARA DE COMERCIO FILE
      if (files.camaraComercioFile && files.camaraComercioFile[0]) {
        const camaraFile = files.camaraComercioFile[0];
        const fileName = `camara-${Date.now()}-${camaraFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);
        
        fs.writeFileSync(filePath, camaraFile.buffer);
        documentUrls.camaraComercioUrl = `http://localhost:3001/uploads/${fileName}`;
      }

      // ✅ PROCESAR CÉDULA REPRESENTANTE FILE
      if (files.cedulaRepresentanteFile && files.cedulaRepresentanteFile[0]) {
        const cedulaFile = files.cedulaRepresentanteFile[0];
        const fileName = `cedula-${Date.now()}-${cedulaFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);
        
        fs.writeFileSync(filePath, cedulaFile.buffer);
        documentUrls.cedulaRepresentanteUrl = `http://localhost:3001/uploads/${fileName}`;
      }
      
      return documentUrls;
    } catch (error) {
      throw new InternalServerErrorException('Error al guardar archivos: ' + error.message);
    }
  }

  // 🔹 Establecer o actualizar sectores económicos
  async setSectors(
    ownerId: number,
    sectorDto: CreateCompanySectorDto | CreateCompanySectorDto[],
  ): Promise<CompanySector[]> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    const sectorsArray = Array.isArray(sectorDto) ? sectorDto : [sectorDto];

    await this.sectorRepository.delete({ company: { id: company.id } });

    const newSectors = sectorsArray.map((s) =>
      this.sectorRepository.create({
        company,
        sector: s.sector,
        subsector: s.subsector,
        actividad: s.actividad,
      }),
    );

    return this.sectorRepository.save(newSectors);
  }
}