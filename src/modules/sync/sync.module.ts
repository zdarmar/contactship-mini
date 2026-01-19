import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

import { SyncService } from './sync.service';
import { Lead } from '../leads/entities/lead.entity';
import { SyncLeadProcessor } from './processors/sync-lead.processor';

@Module({
  imports: [
    HttpModule.registerAsync({
      useFactory: () => ({
        timeout: 5000,
        maxRedirects: 5,
      }),
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Lead]),
    BullModule.registerQueue({
      name: 'sync-leads',
    }),
  ],
  providers: [SyncService, SyncLeadProcessor],
  exports: [SyncService],
})
export class SyncModule {}
