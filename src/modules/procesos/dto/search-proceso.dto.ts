import { IsOptional, IsString, IsNumber, IsDateString, IsArray, Min, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchProcesoDto {
  // Text search (OR between these fields)
  @IsOptional()
  @IsString()
  searchText?: string;

  // Individual filters
  @IsOptional()
  @IsString()
  unspscCode?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  statusId?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  processTypeId?: number;

  // Date range filters
  @IsOptional()
  @IsDateString()
  publicationDateFrom?: string;

  @IsOptional()
  @IsDateString()
  publicationDateTo?: string;

  @IsOptional()
  @IsDateString()
  offerReceptionDateFrom?: string;

  @IsOptional()
  @IsDateString()
  offerReceptionDateTo?: string;

  @IsOptional()
  @IsDateString()
  estimatedOpeningDateFrom?: string;

  @IsOptional()
  @IsDateString()
  estimatedOpeningDateTo?: string;

  // Pagination
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  limit?: number = 10;
}
