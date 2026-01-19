import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

import { Lead } from './entities/lead.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private leadsRepository: Repository<Lead>,
    @InjectQueue('summarize-leads')
    private summarizeLeadsQueue: Queue,
  ) {}

  async create(createLeadDto: CreateLeadDto): Promise<Lead> {
    const existingLead = await this.leadsRepository.findOne({
      where: { email: createLeadDto.email },
    });

    if (existingLead)
      throw new Error(`Lead con email ${createLeadDto.email} ya existe.`);

    const lead = this.leadsRepository.create(createLeadDto);
    return this.leadsRepository.save(lead);
  }

  async findAll(paginationQuery: PaginationQueryDto): Promise<Lead[]> {
    const { limit, offset } = paginationQuery;
    return this.leadsRepository.find({ skip: offset, take: limit });
  }

  async findOne(id: string): Promise<Lead> {
    const lead = await this.leadsRepository.findOne({ where: { id } });
    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }
    return lead;
  }

  async summarizeLead(id: string): Promise<{ jobId: string; message: string }> {
    const lead = await this.findOne(id);
    if (!lead) throw new NotFoundException(`Lead con ID ${id} no encontrado`);

    const job = await this.summarizeLeadsQueue.add(
      'summarize-lead',
      { leadId: id },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    );

    return {
      jobId: job.id!,
      message: `Trabajo de resumen encolado para lead ${id}. Job ID: ${job.id}`,
    };
  }
}
