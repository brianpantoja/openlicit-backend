// src/modules/tracking/tracking.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tracking, TrackingStatus } from './entities/tracking.entity';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateTrackingDto } from './dto/update-tracking.dto';
import { TrackingQueryDto } from './dto/tracking-query.dto';
import { ProcesosService } from '../procesos/procesos.service';

// Define interface for process data
interface ProcessData {
  id: string;
  title?: string;
  description?: string;
  entity?: string;
  publicationDate?: Date;
  offerReceptionDate?: Date;
  estimatedOpeningDate?: Date;
  region?: string;
  basePrice?: number;
  contractingMode?: string;
  status?: string;
  processType?: string;
  unspscCode?: string;
  reference?: string;
  secopLink?: string;
  lastUpdated: Date;
  error?: string;
}

export interface TrackingResponse {
  data: Tracking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class TrackingService {
  constructor(
    @InjectRepository(Tracking)
    private trackingRepository: Repository<Tracking>,
    @Inject(forwardRef(() => ProcesosService))
    private procesosService: ProcesosService,
  ) {}

  async create(
    userId: number,
    createTrackingDto: CreateTrackingDto,
  ): Promise<Tracking> {
    console.log('🔧 Creating tracking for user:', userId);
    console.log('🔍 ProcessId received:', createTrackingDto.processId);

    // Check if tracking already exists for this user and process
    const existing = await this.trackingRepository.findOne({
      where: {
        userId,
        processId: createTrackingDto.processId,
      },
    });

    if (existing) {
      throw new ConflictException('You are already tracking this process');
    }

    try {
      // Search for process data in SECOP
      let processData: ProcessData | null = null;
      let trackingStatus = TrackingStatus.ACTIVE;

      try {
        console.log('📡 Searching for process data in SECOP...');

        // Use existing searchProcesses method to find the specific process
        const searchResult = await this.procesosService.searchProcesses({
          searchText: createTrackingDto.processId,
          limit: 10,
          page: 1,
        });

        // Find the exact process by processId
        const foundProcess = searchResult.results.find(
          (process) => process.processId === createTrackingDto.processId,
        );

        if (foundProcess) {
          console.log('✅ Process found in SECOP:', foundProcess.title);

          // Determine tracking status based on actual process status
          const processStatus = foundProcess.status?.name || '';
          trackingStatus = this.determineTrackingStatus(processStatus);

          // Map process data to the format we need
          processData = {
            id: foundProcess.processId,
            title: foundProcess.title,
            description: foundProcess.description,
            entity: foundProcess.entity,
            publicationDate: foundProcess.publicationDate,
            offerReceptionDate: foundProcess.offerReceptionDate,
            estimatedOpeningDate: foundProcess.estimatedOpeningDate,
            region: foundProcess.region,
            basePrice: foundProcess.basePrice,
            contractingMode: foundProcess.contractingMode,
            status: foundProcess.status?.name, // Real process status from SECOP
            processType: foundProcess.processType?.name,
            unspscCode: foundProcess.unspsc?.code,
            reference: foundProcess.reference,
            secopLink: foundProcess.secopLink,
            lastUpdated: new Date(),
          };

          console.log('📊 processData prepared:', {
            title: processData.title,
            entity: processData.entity,
            processStatus: processData.status,
            trackingStatus: trackingStatus,
          });
        } else {
          console.warn(
            '⚠️ Process not found in SECOP:',
            createTrackingDto.processId,
          );
          processData = {
            id: createTrackingDto.processId,
            error: 'Process not found in SECOP',
            lastUpdated: new Date(),
          };
        }
      } catch (secopError: unknown) {
        const errorMessage =
          secopError instanceof Error ? secopError.message : 'Unknown error';
        console.error('❌ Error searching SECOP data:', errorMessage);
        processData = {
          id: createTrackingDto.processId,
          error: `Error fetching process data: ${errorMessage}`,
          lastUpdated: new Date(),
        };
      }

      // Create tracking with process data and proper status
      const tracking = this.trackingRepository.create({
        ...createTrackingDto,
        userId,
        processData,
        status: trackingStatus, // Set intelligent tracking status
      });

      const savedTracking = await this.trackingRepository.save(tracking);

      console.log('✅ Tracking created successfully:', {
        id: savedTracking.id,
        processId: savedTracking.processId,
        status: savedTracking.status,
        hasProcessData: !!savedTracking.processData,
      });

      return savedTracking;
    } catch (error) {
      console.error('❌ Error creating tracking:', error);
      throw new InternalServerErrorException('Error creating tracking');
    }
  }

  async findAll(
    userId: number,
    query: TrackingQueryDto,
  ): Promise<TrackingResponse> {
    const page = query.page ? parseInt(query.page) : 1;
    const limit = query.limit ? parseInt(query.limit) : 10;
    const skip = (page - 1) * limit;

    const where: {
      userId: number;
      status?: TrackingStatus;
      isFavorite?: boolean;
    } = { userId };

    if (query.status) {
      where.status = query.status;
    }

    if (query.isFavorite) {
      where.isFavorite = query.isFavorite === 'true';
    }

    const [data, total] = await this.trackingRepository.findAndCount({
      where,
      order: this.buildOrder(query),
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(userId: number, id: number): Promise<Tracking> {
    const tracking = await this.trackingRepository.findOne({
      where: { id, userId },
    });

    if (!tracking) {
      throw new NotFoundException('Tracking not found');
    }

    return tracking;
  }

  async update(
    userId: number,
    id: number,
    updateTrackingDto: UpdateTrackingDto,
  ): Promise<Tracking> {
    console.log('🔧 Updating tracking:', id, 'for user:', userId);

    const tracking = await this.findOne(userId, id);

    try {
      Object.assign(tracking, updateTrackingDto);

      const updatedTracking = await this.trackingRepository.save(tracking);
      console.log('✅ Tracking updated successfully:', updatedTracking.id);

      return updatedTracking;
    } catch (error) {
      console.error('❌ Error updating tracking:', error);
      throw new InternalServerErrorException('Error updating tracking');
    }
  }

  async remove(
    userId: number,
    id: number,
  ): Promise<{ success: boolean; message: string }> {
    console.log('🔧 Deleting tracking:', id, 'for user:', userId);

    try {
      const tracking = await this.trackingRepository.findOne({
        where: { id, userId },
      });

      if (!tracking) {
        console.warn('⚠️ Tracking not found for deletion:', { id, userId });
        return {
          success: false,
          message: 'Tracking not found or already deleted',
        };
      }

      await this.trackingRepository.remove(tracking);
      console.log('✅ Tracking deleted successfully');

      return {
        success: true,
        message: 'Tracking deleted successfully',
      };
    } catch (error) {
      console.error('❌ Error deleting tracking:', error);
      throw new InternalServerErrorException('Error deleting tracking');
    }
  }

  async toggleFavorite(userId: number, id: number): Promise<Tracking> {
    console.log('🔧 Toggling favorite for tracking:', id);

    const tracking = await this.findOne(userId, id);
    tracking.isFavorite = !tracking.isFavorite;

    return await this.trackingRepository.save(tracking);
  }

  async findByProcessId(
    userId: number,
    processId: string,
  ): Promise<Tracking | null> {
    return this.trackingRepository.findOne({
      where: { userId, processId },
    });
  }

  private buildOrder(query: TrackingQueryDto): {
    [key: string]: 'ASC' | 'DESC';
  } {
    const sortBy = query.sortBy || 'created_at';
    const sortOrder = query.sortOrder || 'DESC';

    const order: { [key: string]: 'ASC' | 'DESC' } = {};

    switch (sortBy) {
      case 'created_at':
        order.createdAt = sortOrder;
        break;
      case 'is_favorite':
        order.isFavorite = sortOrder;
        break;
      default:
        order.createdAt = 'DESC';
    }

    return order;
  }

  private determineTrackingStatus(processStatus: string): TrackingStatus {
    if (!processStatus) return TrackingStatus.ACTIVE;

    const statusLower = processStatus.toLowerCase();

    // Estados que consideramos "archived"
    if (
      statusLower.includes('cancelado') ||
      statusLower.includes('cancelada') ||
      statusLower.includes('obsoleto') ||
      statusLower.includes('desierto')
    ) {
      return TrackingStatus.ARCHIVED;
    }

    // Estados que consideramos "finished"
    if (
      statusLower.includes('adjudicado') ||
      statusLower.includes('seleccionado') ||
      statusLower.includes('finalizado') ||
      statusLower.includes('cerrado') ||
      statusLower.includes('liquidado')
    ) {
      return TrackingStatus.FINISHED;
    }

    // Por defecto, activo
    return TrackingStatus.ACTIVE;
  }
}
