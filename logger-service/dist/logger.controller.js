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
var LoggerController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const logger_service_1 = require("./logger.service");
let LoggerController = LoggerController_1 = class LoggerController {
    loggerService;
    logger = new common_1.Logger(LoggerController_1.name);
    constructor(loggerService) {
        this.loggerService = loggerService;
    }
    async handleActivityLog(data, context) {
        this.logger.log(`Received log event: ${JSON.stringify(data)}`);
        try {
            await this.loggerService.saveLog(data);
            const channel = context.getChannelRef();
            const originalMsg = context.getMessage();
            channel.ack(originalMsg);
        }
        catch (error) {
            this.logger.error(`Failed to save log: ${error.message}`);
        }
    }
};
exports.LoggerController = LoggerController;
__decorate([
    (0, microservices_1.EventPattern)('activity_log'),
    __param(0, (0, microservices_1.Payload)()),
    __param(1, (0, microservices_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, microservices_1.RmqContext]),
    __metadata("design:returntype", Promise)
], LoggerController.prototype, "handleActivityLog", null);
exports.LoggerController = LoggerController = LoggerController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [logger_service_1.LoggerService])
], LoggerController);
//# sourceMappingURL=logger.controller.js.map