import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { CompanyLocation } from './entities/company-location.entity';
import { CompanyDocuments } from './entities/company-documents.entity';
import { CompanySector } from './entities/company-sector.entity';



@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      CompanyLocation,
      CompanyDocuments,
      CompanySector,
    ]),
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
