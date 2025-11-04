// src/modules/unspsc/dto/import-unspsc.dto.ts
export class ImportUnspscDto {
  code: string;
  name: string; 
  level: 'segment' | 'family' | 'class' | 'commodity';
  parentCode?: string;
}
