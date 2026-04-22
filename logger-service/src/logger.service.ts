import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger(LoggerService.name);

  constructor(
    @InjectRepository(ActivityLog)
    private activityLogRepository: Repository<ActivityLog>,
  ) {}

  async saveLog(data: {
    userId: number;
    userEmail: string;
    action: string;
    entity: string;
    entityId?: number;
    oldData?: any;
    newData?: any;
    timestamp?: string;
  }): Promise<ActivityLog> {
    const log = this.activityLogRepository.create({
      user_id: data.userId,
      user_email: data.userEmail,
      action: data.action,
      entity: data.entity,
      entity_id: data.entityId,
      old_data: data.oldData,
      new_data: data.newData,
    });

    const saved = await this.activityLogRepository.save(log);
    this.logger.log(
      `Activity logged: [${data.action}] ${data.entity}#${data.entityId} by ${data.userEmail}`,
    );
    return saved;
  }
}
