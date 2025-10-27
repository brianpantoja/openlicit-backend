import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt')) 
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
