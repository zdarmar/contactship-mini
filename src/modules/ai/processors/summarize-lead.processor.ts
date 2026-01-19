import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../../leads/entities/lead.entity';
import { AiService } from '../ai.service';

export interface SummarizeLeadJobData {
  leadId: string;
}

@Processor('summarize-leads')
export class SummarizeLeadProcessor extends WorkerHost {
  private readonly logger = new Logger(SummarizeLeadProcessor.name);

  constructor(
    @InjectRepository(Lead)
    private leadsRepository: Repository<Lead>,
    private aiService: AiService,
  ) {
    super();
  }

  async process(job: Job<SummarizeLeadJobData>): Promise<Lead> {
    const { leadId } = job.data;
    this.logger.log(
      `Generando resumen IA para lead: ${leadId} (Job ID: ${job.id})`,
    );

    try {
      const lead = await this.leadsRepository.findOne({
        where: { id: leadId },
      });

      if (!lead) {
        throw new Error(`Lead con ID ${leadId} no encontrado`);
      }

      const { summary, next_action } =
        await this.aiService.generateLeadSummary(lead);

      lead.summary = summary;
      lead.next_action = next_action;

      const savedLead = await this.leadsRepository.save(lead);
      this.logger.log(`Resumen IA generado exitosamente para lead: ${leadId}`);
      return savedLead;
    } catch (error) {
      this.logger.error(
        `Error generando resumen para lead ${leadId}: ${error}`,
      );
      throw error;
    }
  }
}
