// src/modules/tracking/tracking.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TrackingService } from './tracking.service';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateTrackingDto } from './dto/update-tracking.dto';
import { TrackingQueryDto } from './dto/tracking-query.dto';

interface UserPayload {
  userId: number;
  email: string;
}

@Controller('tracking')
@UseGuards(JwtAuthGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post()
  create(
    @CurrentUser() user: UserPayload,
    @Body() createTrackingDto: CreateTrackingDto,
  ) {
    return this.trackingService.create(user.userId, createTrackingDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserPayload, @Query() query: TrackingQueryDto) {
    return this.trackingService.findAll(user.userId, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: UserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.trackingService.findOne(user.userId, id);
  }

  @Put(':id')
  update(
    @CurrentUser() user: UserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTrackingDto: UpdateTrackingDto,
  ) {
    return this.trackingService.update(user.userId, id, updateTrackingDto);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: UserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const result = await this.trackingService.remove(user.userId, id);

    if (!result.success) {
      // Return 200 with message instead of 404
      return result;
    }

    return result;
  }

  @Put(':id/favorite')
  toggleFavorite(
    @CurrentUser() user: UserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.trackingService.toggleFavorite(user.userId, id);
  }

  @Get('process/:processId')
  findByProcessId(
    @CurrentUser() user: UserPayload,
    @Param('processId') processId: string,
  ) {
    return this.trackingService.findByProcessId(user.userId, processId);
  }
}
