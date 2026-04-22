import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { LoggerService } from './logger.service';

@Controller()
export class LoggerController {
  private readonly logger = new Logger(LoggerController.name);

  constructor(private loggerService: LoggerService) {}

  @EventPattern('activity_log')
  async handleActivityLog(@Payload() data: any, @Ctx() context: RmqContext) {
    this.logger.log(`Received log event: ${JSON.stringify(data)}`);

    try {
      await this.loggerService.saveLog(data);

      // Acknowledge the message
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.ack(originalMsg);
    } catch (error: any) {
      this.logger.error(`Failed to save log: ${error.message}`);
    }
  }
}
