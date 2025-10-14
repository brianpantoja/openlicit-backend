import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard) 
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,  
  ) {}

  @Get()
  async getDashboard() {
    return this.dashboardService.getDashboardData();  
  }

  @Get('users')
  async getUsers() {
    return this.dashboardService.getUsers();
  }
}
