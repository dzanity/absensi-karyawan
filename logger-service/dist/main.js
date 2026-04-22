"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const microservices_1 = require("@nestjs/microservices");
const logger_module_1 = require("./logger.module");
const config_1 = require("@nestjs/config");
async function bootstrap() {
    const appContext = await core_1.NestFactory.createApplicationContext(logger_module_1.LoggerModule);
    const configService = appContext.get(config_1.ConfigService);
    const rabbitmqUrl = configService.get('RABBITMQ_URL', 'amqp://localhost:5672');
    await appContext.close();
    const app = await core_1.NestFactory.createMicroservice(logger_module_1.LoggerModule, {
        transport: microservices_1.Transport.RMQ,
        options: {
            urls: [rabbitmqUrl],
            queue: 'activity_log',
            queueOptions: {
                durable: true,
            },
            noAck: false,
        },
    });
    await app.listen();
    console.log('\n📝 Logger Microservice is running');
    console.log(`🐰 Listening on RabbitMQ queue: activity_log\n`);
}
bootstrap().catch((err) => {
    console.error('Logger service failed to start:', err.message);
    process.exit(1);
});
//# sourceMappingURL=main.js.map