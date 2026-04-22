import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
export declare class LoggerService {
    private activityLogRepository;
    private readonly logger;
    constructor(activityLogRepository: Repository<ActivityLog>);
    saveLog(data: {
        userId: number;
        userEmail: string;
        action: string;
        entity: string;
        entityId?: number;
        oldData?: any;
        newData?: any;
        timestamp?: string;
    }): Promise<ActivityLog>;
}
