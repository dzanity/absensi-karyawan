import { RmqContext } from '@nestjs/microservices';
import { LoggerService } from './logger.service';
export declare class LoggerController {
    private loggerService;
    private readonly logger;
    constructor(loggerService: LoggerService);
    handleActivityLog(data: any, context: RmqContext): Promise<void>;
}
