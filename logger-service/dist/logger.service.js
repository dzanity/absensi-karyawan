"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var LoggerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const activity_log_entity_1 = require("./entities/activity-log.entity");
let LoggerService = LoggerService_1 = class LoggerService {
    activityLogRepository;
    logger = new common_1.Logger(LoggerService_1.name);
    constructor(activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }
    async saveLog(data) {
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
        this.logger.log(`Activity logged: [${data.action}] ${data.entity}#${data.entityId} by ${data.userEmail}`);
        return saved;
    }
};
exports.LoggerService = LoggerService;
exports.LoggerService = LoggerService = LoggerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(activity_log_entity_1.ActivityLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], LoggerService);
//# sourceMappingURL=logger.service.js.map