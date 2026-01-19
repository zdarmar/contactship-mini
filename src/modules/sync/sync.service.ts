import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HttpService } from '@nestjs/axios';
import { catchError, firstValueFrom } from 'rxjs';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

import { CreateLeadDto } from '../leads/dto/create-lead.dto';
import { RandomUser } from './interfaces/random-user.interface';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly httpService: HttpService,
    @InjectQueue('sync-leads')
    private syncLeadsQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleCron() {
    this.logger.log('Iniciando sincronización de leads externos...');
    await this.syncExternalLeads();
    this.logger.log('Sincronización de leads externos completada.');
  }

  async syncExternalLeads(): Promise<void> {
    try {
      const users = await this.fetchRandomUsers(10);

      let jobsEnqueued = 0;
      for (const user of users) {
        const leadDto = this.mapRandomUserToLeadDto(user);

        await this.syncLeadsQueue.add(
          'sync-lead',
          { leadDto },
          {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 2000,
            },
          },
        );
        jobsEnqueued++;
      }

      this.logger.log(
        `Se encolaron ${jobsEnqueued} trabajos de sincronización de ${users.length} usuarios obtenidos.`,
      );
    } catch (error) {
      this.logger.error(`Error en la sincronización: ${error}`, error);
    }
  }

  private async fetchRandomUsers(count: number): Promise<RandomUser[]> {
    const url = `https://randomuser.me/api/?results=${count}`;
    const { data } = await firstValueFrom<{ data: { results: RandomUser[] } }>(
      this.httpService.get(url).pipe(
        catchError((error) => {
          this.logger.error(`Error al obtener datos de la API: ${error}`);
          throw error;
        }),
      ),
    );

    return data.results;
  }

  private mapRandomUserToLeadDto(user: RandomUser): CreateLeadDto {
    return {
      first_name: user.name.first,
      last_name: user.name.last,
      email: user.email,
      phone: user.phone,
      address: `${user.location.street.name} - ${user.location.street.number}`,
      city: user.location.city,
      state: user.location.state,
      country: user.location.country,
      is_synced: true,
    };
  }
}
