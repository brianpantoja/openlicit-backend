// src/common/shared/utils/secop-formatters.ts
export const formatRegionForSecop = (region: string): string => {
  const regionMapping: { [key: string]: string } = {
    bogota: 'Distrito Capital de Bogotá',
    bogotá: 'Distrito Capital de Bogotá',
    antioquia: 'Antioquia',
    valle: 'Valle del Cauca',
    cundinamarca: 'Cundinamarca',
    atlantico: 'Atlántico',
    bolivar: 'Bolívar',
    santander: 'Santander',
    nariño: 'Nariño',
    'nariÃ±o': 'Nariño', // Para encoding issues
    cordoba: 'Córdoba',
    boyaca: 'Boyacá',
    huila: 'Huila',
    tolima: 'Tolima',
    magdalena: 'Magdalena',
    cesar: 'Cesar',
    'la guajira': 'La Guajira',
    guajira: 'La Guajira',
    cauca: 'Cauca',
    choco: 'Chocó',
    meta: 'Meta',
    arauca: 'Arauca',
    casanare: 'Casanare',
    putumayo: 'Putumayo',
    amazonas: 'Amazonas',
    guainia: 'Guainía',
    guaviare: 'Guaviare',
    vaupes: 'Vaupés',
    vichada: 'Vichada',
    'san andres': 'San Andrés',
  };

  const normalizedRegion = region.toLowerCase().trim();
  return regionMapping[normalizedRegion] || region;
};
