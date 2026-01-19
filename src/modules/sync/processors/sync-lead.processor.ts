import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../../leads/entities/lead.entity';
import { CreateLeadDto } from '../../leads/dto/create-lead.dto';

export interface SyncLeadJobData {
  leadDto: CreateLeadDto;
}

@Processor('sync-leads')
export class SyncLeadProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncLeadProcessor.name);

  constructor(
    @InjectRepository(Lead)
    private leadsRepository: Repository<Lead>,
  ) {
    super();
  }

  async process(job: Job<SyncLeadJobData>): Promise<boolean> {
    const { leadDto } = job.data;
    this.logger.log(`Procesando lead: ${leadDto.email} (Job ID: ${job.id})`);

    try {
      const existingLead = await this.leadsRepository.findOne({
        where: { email: leadDto.email },
      });

      if (existingLead) {
        this.logger.debug(
          `Lead con email ${leadDto.email} ya existe. Saltando.`,
        );
        return false;
      }

      const lead = this.leadsRepository.create(leadDto);
      await this.leadsRepository.save(lead);
      this.logger.debug(`Lead creado para email: ${leadDto.email}`);
      return true;
    } catch (error) {
      this.logger.error(`Error procesando lead ${leadDto.email}: ${error}`);
      throw error;
    }
  }
}
