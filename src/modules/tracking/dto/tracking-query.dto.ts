// src/modules/tracking/dto/tracking-query.dto.ts
import {
  IsOptional,
  IsEnum,
  IsBooleanString,
  IsNumberString,
  IsString,
} from 'class-validator';
import { TrackingStatus } from '../entities/tracking.entity';

export class TrackingQueryDto {
  @IsOptional()
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;

  @IsOptional()
  @IsBooleanString()
  isFavorite?: string;

  @IsOptional()
  @IsNumberString()
  page?: string;

  @IsOptional()
  @IsNumberString()
  limit?: string;

  @IsOptional()
  @IsString()
  sortBy?: string; // 'created_at', 'is_favorite'

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}
