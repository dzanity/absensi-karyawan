import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerController } from './logger.controller';
import { LoggerService } from './logger.service';
import { ActivityLog } from './entities/activity-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('LOG_DB_HOST', 'localhost'),
        port: configService.get<number>('LOG_DB_PORT', 3306),
        username: configService.get('LOG_DB_USERNAME', 'root'),
        password: configService.get('LOG_DB_PASSWORD', ''),
        database: configService.get('LOG_DB_NAME', 'absensi_log'),
        entities: [ActivityLog],
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([ActivityLog]),
  ],
  controllers: [LoggerController],
  providers: [LoggerService],
})
export class LoggerModule {}
