import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyLocation } from './entities/company-location.entity';
import { CompanyDocuments } from './entities/company-documents.entity';
import { CompanySector } from './entities/company-sector.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CreateCompanyLocationDto } from './dto/create-company-location.dto';
import { CreateCompanySectorDto } from './dto/create-company-sector.dto';
import * as fs from 'fs';
import * as path from 'path';

interface DocumentUrls {
  rutUrl?: string;
  chamberCommerceUrl?: string;
  legalManagerUrl?: string;
}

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
      rutFile?: Express.Multer.File[];
      chamberCommerceFile?: Express.Multer.File[];
      managerIdFile?: Express.Multer.File[];
    },
  ): Promise<CompanyDocuments> {
    const company = await this.findByOwner(ownerId);
    if (!company) throw new NotFoundException('Company not found');

    const documentUrls = this.processUploadedFiles(files); // Quitado el await

    let documents = await this.documentsRepository.findOne({
      where: { company: { id: company.id } },
    });

    if (!documents) {
      documents = this.documentsRepository.create({
        rutUrl: documentUrls.rutUrl,
        chamberCommerceUrl: documentUrls.chamberCommerceUrl,
        legalManagerUrl: documentUrls.legalManagerUrl,
        company,
      });
    } else {
      if (documentUrls.rutUrl) documents.rutUrl = documentUrls.rutUrl;
      if (documentUrls.chamberCommerceUrl)
        documents.chamberCommerceUrl = documentUrls.chamberCommerceUrl;
      if (documentUrls.legalManagerUrl)
        documents.legalManagerUrl = documentUrls.legalManagerUrl;
    }

    return this.documentsRepository.save(documents);
  }

  private processUploadedFiles(files: {
    rutFile?: Express.Multer.File[];
    chamberCommerceFile?: Express.Multer.File[];
    managerIdFile?: Express.Multer.File[];
  }): DocumentUrls {
    const uploadsDir = path.join(process.cwd(), 'uploads');

    // Crear directorio si no existe
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const documentUrls: DocumentUrls = {};

    try {
      // ✅ PROCESAR RUT FILE
      if (files.rutFile && files.rutFile[0]) {
        const rutFile = files.rutFile[0];
        const fileName = `rut-${Date.now()}-${rutFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);

        fs.writeFileSync(filePath, rutFile.buffer);
        documentUrls.rutUrl = `http://localhost:3001/uploads/${fileName}`;
      }

      if (files.chamberCommerceFile && files.chamberCommerceFile[0]) {
        const camaraFile = files.chamberCommerceFile[0];
        const fileName = `camara-${Date.now()}-${camaraFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);

        fs.writeFileSync(filePath, camaraFile.buffer);
        documentUrls.chamberCommerceUrl = `http://localhost:3001/uploads/${fileName}`;
      }

      if (files.managerIdFile && files.managerIdFile[0]) {
        const cedulaFile = files.managerIdFile[0];
        const fileName = `cedula-${Date.now()}-${cedulaFile.originalname}`;
        const filePath = path.join(uploadsDir, fileName);

        fs.writeFileSync(filePath, cedulaFile.buffer);
        documentUrls.legalManagerUrl = `http://localhost:3001/uploads/${fileName}`;
      }

      return documentUrls;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new InternalServerErrorException(
        'Error al guardar archivos: ' + errorMessage,
      );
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
        activity: s.activity,
      }),
    );

    return this.sectorRepository.save(newSectors);
  }
}
