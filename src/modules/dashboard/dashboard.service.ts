import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardService {
  async getDashboardData() {

    return {
      stats: {
        totalUsers: 50,
        activeUsers: 35,
      },
    };
  }

  async getUsers() {
    return [
      { id: 1, name: 'Juan', email: 'juan@test.com' },
      { id: 2, name: 'Ana', email: 'ana@test.com' },
    ];
  }
  
}
