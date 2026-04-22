import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { LoggerModule } from './logger.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // Create a temporary app to read config
  const appContext = await NestFactory.createApplicationContext(LoggerModule);
  const configService = appContext.get(ConfigService);
  const rabbitmqUrl = configService.get<string>(
    'RABBITMQ_URL',
    'amqp://localhost:5672',
  );
  await appContext.close();

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    LoggerModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [rabbitmqUrl],
        queue: 'activity_log',
        queueOptions: {
          durable: true,
        },
        noAck: false,
      },
    },
  );

  await app.listen();
  console.log('\n📝 Logger Microservice is running');
  console.log(`🐰 Listening on RabbitMQ queue: activity_log\n`);
}

bootstrap().catch((err) => {
  console.error('Logger service failed to start:', err.message);
  process.exit(1);
});
