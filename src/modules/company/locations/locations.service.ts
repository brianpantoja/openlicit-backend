// src/modules/company/services/locations.service.ts
import { Injectable } from '@nestjs/common';
import { ColombiaLocationsResponseDto } from '../dto/colombia-locations.dto';

@Injectable()
export class LocationsService {
  private readonly colombiaLocations: Record<string, string[]> = {
    Amazonas: ['Leticia', 'Puerto Nariño'],
    Antioquia: [
      'Medellín',
      'Bello',
      'Envigado',
      'Itagüí',
      'Rionegro',
      'Turbo',
      'Apartadó',
      'La Ceja',
      'Sabaneta',
      'Caucasia',
      'Copacabana',
      'Girardota',
      'Marinilla',
      'Santa Fe de Antioquia',
      'Carepa',
      'El Bagre',
    ],
    Arauca: ['Arauca', 'Arauquita', 'Saravena', 'Tame'],
    Atlántico: [
      'Barranquilla',
      'Soledad',
      'Malambo',
      'Puerto Colombia',
      'Galapa',
      'Sabanalarga',
    ],
    Bolívar: [
      'Cartagena',
      'Magangué',
      'Turbaco',
      'El Carmen de Bolívar',
      'Arjona',
      'Mompós',
    ],
    Boyacá: [
      'Tunja',
      'Duitama',
      'Sogamoso',
      'Chiquinquirá',
      'Samacá',
      'Nobsa',
      'Paipa',
    ],
    Caldas: [
      'Manizales',
      'Villamaría',
      'La Dorada',
      'Chinchiná',
      'Riosucio',
      'Supía',
    ],
    Caquetá: ['Florencia', 'La Montañita', 'Curillo', 'Morelia'],
    Casanare: ['Yopal', 'Aguazul', 'Villanueva', 'Monterrey', 'Tauramena'],
    Cauca: [
      'Popayán',
      'Santander de Quilichao',
      'Puerto Tejada',
      'Patía',
      'Guapi',
      'El Tambo',
    ],
    Cesar: [
      'Valledupar',
      'Aguachica',
      'Curumaní',
      'La Jagua de Ibirico',
      'Bosconia',
    ],
    Chocó: ['Quibdó', 'Istmina', 'Condoto', 'Tadó', 'Nuquí'],
    Córdoba: ['Montería', 'Cereté', 'Sahagún', 'Lorica', 'Planeta Rica'],
    Cundinamarca: [
      'Bogotá D.C.',
      'Soacha',
      'Chía',
      'Zipaquirá',
      'Girardot',
      'Facatativá',
      'Mosquera',
      'Funza',
      'Fusagasugá',
      'Madrid',
      'La Calera',
    ],
    Guainía: ['Inírida'],
    Guaviare: ['San José del Guaviare'],
    Huila: ['Neiva', 'Pitalito', 'La Plata', 'Garzón'],
    'La Guajira': ['Riohacha', 'Maicao', 'Uribia', 'Fonseca'],
    Magdalena: ['Santa Marta', 'Ciénaga', 'Fundación', 'Aracataca'],
    Meta: ['Villavicencio', 'Acacías', 'Granada', 'Puerto López'],
    Nariño: ['Pasto', 'Ipiales', 'Tumaco', 'La Unión'],
    'Norte de Santander': ['Cúcuta', 'Ocaña', 'Pamplona', 'Los Patios'],
    Putumayo: ['Mocoa', 'Puerto Asís', 'Sibundoy'],
    Quindío: ['Armenia', 'Calarcá', 'Montenegro', 'La Tebaida'],
    Risaralda: [
      'Pereira',
      'Dosquebradas',
      'Santa Rosa de Cabal',
      'La Virginia',
    ],
    'San Andrés y Providencia': ['San Andrés', 'Providencia'],
    Santander: [
      'Bucaramanga',
      'Floridablanca',
      'Girón',
      'Piedecuesta',
      'Barrancabermeja',
      'Socorro',
      'San Gil',
      'Lebrija',
    ],
    Sucre: ['Sincelejo', 'Corozal', 'Sampués', 'San Marcos'],
    Tolima: ['Ibagué', 'Espinal', 'Melgar', 'Honda'],
    'Valle del Cauca': [
      'Cali',
      'Palmira',
      'Buga',
      'Tuluá',
      'Cartago',
      'Jamundí',
      'Yumbo',
      'Buenaventura',
      'Sevilla',
    ],
    Vaupés: ['Mitú'],
    Vichada: ['Puerto Carreño'],
  };

  getAllLocations(): ColombiaLocationsResponseDto {
    const locations = Object.entries(this.colombiaLocations).map(
      ([department, municipalities]) => ({
        department,
        municipalities,
      }),
    );

    return { locations };
  }

  getDepartments(): string[] {
    return Object.keys(this.colombiaLocations);
  }

  getMunicipalitiesByDepartment(department: string): string[] {
    return this.colombiaLocations[department] || [];
  }

  searchLocations(searchTerm: string): ColombiaLocationsResponseDto {
    const filteredLocations = Object.entries(this.colombiaLocations)
      .filter(
        ([department, municipalities]) =>
          department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          municipalities.some((municipality) =>
            municipality.toLowerCase().includes(searchTerm.toLowerCase()),
          ),
      )
      .map(([department, municipalities]) => ({
        department,
        municipalities: municipalities.filter((municipality) =>
          municipality.toLowerCase().includes(searchTerm.toLowerCase()),
        ),
      }));

    return { locations: filteredLocations };
  }
}
