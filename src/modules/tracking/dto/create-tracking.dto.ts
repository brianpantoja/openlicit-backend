// src/modules/tracking/dto/create-tracking.dto.ts
import { IsString, IsBoolean, IsOptional, IsEnum } from 'class-validator';
import { TrackingStatus } from '../entities/tracking.entity';

export class CreateTrackingDto {
  @IsString()
  processId: string;

  @IsOptional()
  @IsBoolean()
  isFavorite?: boolean;

  @IsOptional()
  @IsString()
  personalNotes?: string;

  @IsOptional()
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;
}
