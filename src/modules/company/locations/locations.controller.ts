// src/modules/company/controllers/locations.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LocationsService } from './locations.service';
import { ColombiaLocationsResponseDto } from '../dto/colombia-locations.dto';

@Controller('locations')
@UseGuards(AuthGuard('jwt'))
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get('colombia')
  getColombiaLocations(): ColombiaLocationsResponseDto {
    return this.locationsService.getAllLocations();
  }

  @Get('departments')
  getDepartments(): string[] {
    return this.locationsService.getDepartments();
  }

  @Get('municipalities')
  getMunicipalitiesByDepartment(
    @Query('department') department: string,
  ): string[] {
    return this.locationsService.getMunicipalitiesByDepartment(department);
  }

  @Get('search')
  searchLocations(
    @Query('q') searchTerm: string,
  ): ColombiaLocationsResponseDto {
    return this.locationsService.searchLocations(searchTerm);
  }
}
