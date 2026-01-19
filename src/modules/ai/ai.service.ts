import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Lead } from '../leads/entities/lead.entity';
import { OpenAI } from 'openai';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error(
        'OPENAI_API_KEY no está definida en las variables de entorno',
      );
    }
    this.openai = new OpenAI({ apiKey: apiKey, timeout: 10000 });
  }

  async generateLeadSummary(
    lead: Lead,
  ): Promise<{ summary: string; next_action: string }> {
    this.logger.log(`Generando resumen IA para lead: ${lead.id}`);

    try {
      const prompt = this.buildPrompt(lead);

      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'Eres un asistente especializado en análisis de leads. Genera un resumen conciso y sugiere una próxima acción específica.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 200,
        response_format: { type: 'json_object' },
      });

      const responseContent = response.choices[0]?.message?.content;

      if (!responseContent) {
        throw new Error('Respuesta vacía de OpenAI');
      }

      const result = this.parseAIResponse(responseContent);
      this.logger.log(`Resumen IA generado exitosamente para lead: ${lead.id}`);
      return result;
    } catch (error) {
      this.logger.error(`Error al generar resumen con IA: ${error}`);
      return this.getFallbackResponse(lead);
    }
  }

  private buildPrompt(lead: Lead): string {
    return `
    Analiza el siguiente lead y genera un JSON con dos campos:
      - "summary": Un resumen conciso del lead (máximo 100 caracteres)
      - "next_action": Una próxima acción sugerida debe ser una tarea concreta y breve (máximo 50 caracteres)

      Datos del lead:
      - Nombre: ${lead.first_name} ${lead.last_name}
      - Email: ${lead.email}
      - Teléfono: ${lead.phone}
      - Dirección: ${lead.address}, ${lead.city}, ${lead.state}, ${lead.country}

      IMPORTANTE: Responde SOLO con un objeto JSON válido. No incluyas texto adicional.
      Ejemplo: {"summary": "Lead interesado en producto X", "next_action": "Contactar por email en 24h"}`;
  }

  private parseAIResponse(responseContent: string): {
    summary: string;
    next_action: string;
  } {
    try {
      const parsed = JSON.parse(responseContent) as {
        summary: string;
        next_action: string;
      };

      if (!parsed.summary || !parsed.next_action) {
        throw new Error('Respuesta no tiene el formato esperado');
      }

      return {
        summary: parsed.summary.toString().trim().substring(0, 150),
        next_action: parsed.next_action.toString().trim().substring(0, 100),
      };
    } catch (error) {
      this.logger.warn(`Error parseando respuesta de IA: ${error}`);
      throw new Error(`Respuesta de IA inválida: ${error}`);
    }
  }

  private getFallbackResponse(lead: Lead): {
    summary: string;
    next_action: string;
  } {
    return {
      summary: `Lead ${lead.first_name + ', ' + lead.last_name} - ${lead.email}`,
      next_action: 'Contactar para más información',
    };
  }

  async checkHealth(): Promise<boolean> {
    try {
      await this.openai.models.list();
      return true;
    } catch (error) {
      this.logger.warn(`OpenAI health check failed: ${error}`);
      return false;
    }
  }
}
