// src/modules/unspsc/dto/create-unspsc.dto.ts
export class CreateUnspscDto {
  code: string;
  name: string;
  level: 'segment' | 'family' | 'class' | 'commodity';
  parentCode?: string;
}
