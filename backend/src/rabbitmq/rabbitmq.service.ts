import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqplib from 'amqplib';

export interface LogMessage {
  userId: number;
  userEmail: string;
  action: string;
  entity: string;
  entityId: number;
  oldData?: any;
  newData?: any;
}

@Injectable()
export class RabbitMQService implements OnModuleInit {
  private connection: amqplib.Connection | null = null;
  private channel: amqplib.Channel | null = null;
  private readonly logger = new Logger(RabbitMQService.name);
  private readonly queueName = 'activity_log';
  private isConnected = false;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.connect();
  }

  private async connect(): Promise<void> {
    try {
      const url = this.configService.get<string>(
        'RABBITMQ_URL',
        'amqp://localhost:5672',
      );
      this.connection = await amqplib.connect(url);
      this.channel = await this.connection.createChannel();
      await this.channel.assertQueue(this.queueName, { durable: true });
      this.isConnected = true;
      this.logger.log('Connected to RabbitMQ');

      this.connection.on('close', () => {
        this.isConnected = false;
        this.logger.warn('RabbitMQ connection closed, will retry in 5s...');
        setTimeout(() => this.connect(), 5000);
      });

      this.connection.on('error', (err) => {
        this.logger.error('RabbitMQ connection error:', err.message);
        this.isConnected = false;
      });
    } catch (error: any) {
      this.logger.warn(
        `Could not connect to RabbitMQ: ${error.message}. Logging will be skipped.`,
      );
      this.isConnected = false;
      // Retry connection after 10 seconds
      setTimeout(() => this.connect(), 10000);
    }
  }

  publishLog(message: LogMessage): void {
    if (!this.isConnected || !this.channel) {
      this.logger.warn('RabbitMQ not connected. Log message skipped.');
      return;
    }

    try {
      const msgBuffer = Buffer.from(
        JSON.stringify({
          pattern: this.queueName,
          data: {
            ...message,
            timestamp: new Date().toISOString(),
          },
        }),
      );
      this.channel.sendToQueue(this.queueName, msgBuffer, {
        persistent: true,
      });
      this.logger.log(`Log published: ${message.action} on ${message.entity}`);
    } catch (error: any) {
      this.logger.error(`Failed to publish log: ${error.message}`);
    }
  }

  async onModuleDestroy() {
    try {
      await this.channel?.close();
      await this.connection?.close();
    } catch (e) {
      // ignore
    }
  }
}
