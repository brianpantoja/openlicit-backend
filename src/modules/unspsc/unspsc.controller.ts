// src/modules/unspsc/controllers/unspsc.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  ValidationPipe 
} from '@nestjs/common';
/* import { AuthGuard } from '@nestjs/passport'; */
import { UnspscService } from './unspsc.service';
import { CreateUnspscDto } from './dto/create-unspsc.dto';
import { UnspscSearchDto } from './dto/search-unspsc.dto';

@Controller('unspsc')
/* @UseGuards(AuthGuard('jwt')) */
export class UnspscController {
  constructor(private readonly unspscService: UnspscService) {}

  @Post()
  create(@Body() createUnspscDto: CreateUnspscDto) {
    return this.unspscService.create(createUnspscDto);
  }

  @Post('bulk')
  bulkCreate(@Body() unspscData: CreateUnspscDto[]) {
    return this.unspscService.bulkCreate(unspscData);
  }

  @Get('search')
  search(@Query(new ValidationPipe({ transform: true })) searchDto: UnspscSearchDto) {
    return this.unspscService.search(searchDto);
  }

  @Get('tree')
  getTree(@Query('parentCode') parentCode?: string) {
    return this.unspscService.getTree(parentCode);
  }

  @Get(':code')
  findByCode(@Param('code') code: string) {
    return this.unspscService.findByCode(code);
  }

  @Get(':code/ancestors')
  getAncestors(@Param('code') code: string) {
    return this.unspscService.getAncestors(code);
  }

  @Post(':code')
  update(
    @Param('code') code: string,
    @Body() updateData: Partial<CreateUnspscDto>
  ) {
    return this.unspscService.update(code, updateData);
  }

  @Post(':code/delete')
  remove(@Param('code') code: string) {
    return this.unspscService.remove(code);
  }
}
