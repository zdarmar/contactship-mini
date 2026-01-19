import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { Lead } from './entities/lead.entity';
import { AiService } from '../ai/ai.service';
import { SummarizeLeadProcessor } from '../ai/processors/summarize-lead.processor';
import { SyncModule } from '../sync/sync.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead]),
    BullModule.registerQueue({
      name: 'summarize-leads',
    }),
    SyncModule,
  ],
  controllers: [LeadsController],
  providers: [LeadsService, AiService, SummarizeLeadProcessor],
  exports: [LeadsService, TypeOrmModule],
})
export class LeadsModule {}
