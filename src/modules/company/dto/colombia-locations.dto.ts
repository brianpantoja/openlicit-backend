// src/modules/company/dto/colombia-locations.dto.ts
export class ColombiaLocationDto {
  department: string;
  municipalities: string[];
}

export class ColombiaLocationsResponseDto {
  locations: ColombiaLocationDto[];
}
