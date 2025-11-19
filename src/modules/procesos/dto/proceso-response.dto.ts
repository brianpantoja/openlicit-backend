// proceso-response.dto.ts
export class ProcesoResponseDto {
  processId: string;
  reference?: string;
  title?: string;
  description?: string;
  entity?: string;
  region?: string;
  basePrice?: number;
  publicationDate?: Date;
  offerReceptionDate?: Date;
  estimatedOpeningDate?: Date;
  contractingMode?: string;

  entityNit?: string;
  entityCity?: string;
  entityOrder?: string;
  phase?: string;
  duration?: number;
  durationUnit?: string;
  contractType?: string;
  procedureState?: string;
  adjudicated?: boolean;
  adjudicatedValue?: number;
  adjudicatedDate?: Date;
  providersWithOffers?: number;
  visualizations?: number;
  lotsNumber?: number;

  status?: { id: number; name: string };
  processType?: { id: number; name: string };
  unspsc?: { code: string; description: string };
  secopLink?: string;
}

export class SearchProcesoResponseDto {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  results: ProcesoResponseDto[];
}
