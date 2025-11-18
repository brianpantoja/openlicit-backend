// src/modules/tracking/tracking.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrackingService } from './tracking.service';
import { TrackingController } from './tracking.controller';
import { Tracking } from './entities/tracking.entity';
import { ProcesosModule } from '../procesos/procesos.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tracking]),
    forwardRef(() => ProcesosModule),
  ],
  controllers: [TrackingController],
  providers: [TrackingService],
  exports: [TrackingService],
})
export class TrackingModule {}
