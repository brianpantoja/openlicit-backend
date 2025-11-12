// src/modules/company/company.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { CompanyDocuments } from './entities/company-documents.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, CompanyDocuments])],
  controllers: [CompanyController],

  providers: [CompanyService],

  exports: [CompanyService],
})
export class CompanyModule {}
