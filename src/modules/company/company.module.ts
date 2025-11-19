import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { CompanyDocuments } from './entities/company-documents.entity';
import { User } from '../users/user.entity';
import { LocationsController } from './locations/locations.controller';
import { LocationsService } from './locations/locations.service';

@Module({
  imports: [TypeOrmModule.forFeature([Company, CompanyDocuments, User])],
  controllers: [CompanyController, LocationsController],
  providers: [CompanyService, LocationsService],
  exports: [CompanyService],
})
export class CompanyModule {}
