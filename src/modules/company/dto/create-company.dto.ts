// src/modules/company/dto/create-company.dto.ts
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  sector: string;

  @IsString()
  @IsOptional()
  razonSocial?: string;

  @IsString()
  @IsOptional()
  identificadorTributario?: string;

  @IsString()
  @IsOptional()
  tipoEmpresa?: string;

  @IsString()
  @IsOptional()
  fechaConstitucion?: string;

  @IsString()
  @IsOptional()
  nit?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsNumber()
  minContractValue: number;

  @IsNumber()
  maxContractValue: number;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  municipality: string;

  @IsString()
  @IsNotEmpty()
  tipoDocumento: string;

  @IsString()
  @IsNotEmpty()
  numeroDocumento: string;

  @IsString()
  @IsOptional()
  digitoVerificacion?: string;

  @IsString()
  @IsNotEmpty()
  documentoCompleto: string;
}
