// proceso-response.dto.ts
export class ProcesoResponseDto {
  processId: string;
  reference: string;
  title: string;
  description: string;
  publicationDate?: Date;
  offerReceptionDate?: Date;
  estimatedOpeningDate?: Date;
  region: string;
  entity: string;
  basePrice?: number;
  contractingMode: string;
  status?: { id: number; name: string };
  processType?: { id: number; name: string };
  unspsc?: { code: string; description: string };
  secopLink: string;
}

export class SearchProcesoResponseDto {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  results: ProcesoResponseDto[];
}
