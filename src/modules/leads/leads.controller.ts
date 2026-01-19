import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { CacheKey, CacheTTL, CacheInterceptor } from '@nestjs/cache-manager';

import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { AuthGuard } from '../auth/auth.guard';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Controller()
@UseGuards(AuthGuard)
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post('create-lead')
  create(@Body() createLeadDto: CreateLeadDto) {
    return this.leadsService.create(createLeadDto);
  }

  @Get('leads')
  findAll(@Query() paginationQuery: PaginationQueryDto) {
    return this.leadsService.findAll(paginationQuery);
  }

  @Get('leads/:id')
  @CacheKey('leads/:id')
  @CacheTTL(300)
  @UseInterceptors(CacheInterceptor)
  findOne(@Param('id') id: string) {
    return this.leadsService.findOne(id);
  }

  @Post('leads/:id/summarize')
  summarize(@Param('id') id: string) {
    return this.leadsService.summarizeLead(id);
  }
}
