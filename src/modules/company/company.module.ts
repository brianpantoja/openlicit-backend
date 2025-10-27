import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { CompanyLocation } from './entities/company-location.entity';
import { CompanyDocuments } from './entities/company-documents.entity';
import { CompanySector } from './entities/company-sector.entity';
import { LocationsService } from './locations/locations.service';
import { LocationsController } from './locations/locations.controller';



@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      CompanyLocation,
      CompanyDocuments,
      CompanySector,
    ]),
  ],
  controllers: [CompanyController, LocationsController],
  providers: [CompanyService, LocationsService],
  exports: [CompanyService, LocationsService],
})
export class CompanyModule {}
