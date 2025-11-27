import {
  IsString,
  IsEmail,
  IsDateString,
  MinLength,
  MaxLength,
  Matches,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsArray,
  IsEnum,
  IsObject,
} from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la empresa es requerido' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El nombre es demasiado largo' })
  companyName: string;

  @IsString()
  @IsNotEmpty({ message: 'El NIT es requerido' })
  @MinLength(7, { message: 'El NIT debe tener al menos 7 dígitos' })
  @MaxLength(9, { message: 'El NIT debe tener máximo 9 dígitos' })
  @Matches(/^\d+$/, { message: 'El NIT solo debe contener números' })
  nit: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de empresa es requerido' })
  companyType: string;
  @IsEnum(['natural', 'juridica'], {
    message: 'El tipo de proponente debe ser "natural" o "juridica"',
  })
  @IsOptional()
  proponentType?: 'natural' | 'juridica';
  @IsDateString()
  @IsNotEmpty({ message: 'La fecha de constitución es requerida' })
  constitutionDate: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @IsNotEmpty({ message: 'El correo empresarial es requerido' })
  companyEmail: string;

  @IsString()
  @IsNotEmpty({ message: 'El teléfono es requerido' })
  @MinLength(7, { message: 'El teléfono debe tener al menos 7 dígitos' })
  @MaxLength(10, { message: 'El teléfono debe tener máximo 10 dígitos' })
  @Matches(/^\d+$/, { message: 'El teléfono solo debe contener números' })
  phone: string;

  @IsString()
  @IsNotEmpty({ message: 'El representante legal es requerido' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El nombre es demasiado largo' })
  legalManager: string;

  @IsString()
  @IsNotEmpty({ message: 'El departamento es requerido' })
  department: string;

  @IsString()
  @IsNotEmpty({ message: 'El municipio es requerido' })
  municipality: string;

  @IsString()
  @IsNotEmpty({ message: 'El sector económico es requerido' })
  @MinLength(2, { message: 'El sector debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El sector es demasiado largo' })
  sector: string;

  @IsObject()
  @IsOptional()
  documentsChecklist?: Record<string, boolean>;

  @IsOptional()
  @IsNumber()
  yearsOfExperience?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  unspscCodes?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contractSpecializations?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  operatingRegions?: string[];

  @IsOptional()
  @IsNumber()
  financialCapacity?: number;

  @IsOptional()
  @IsNumber()
  employeeCount?: number;

  @IsOptional()
  @IsNumber()
  annualRevenue?: number;

  @IsOptional()
  @IsNumber()
  previousContractsCount?: number;

  @IsOptional()
  @IsNumber()
  maxContractValue?: number;
}
