import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { EmployeesModule } from './employees/employees.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { User } from './users/entities/user.entity.js';
import { Employee } from './employees/entities/employee.entity.js';
import { Attendance } from './attendance/entities/attendance.entity.js';

@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({ isGlobal: true }),

    // Main database connection
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 3306),
        username: configService.get('DB_USERNAME', 'root'),
        password: configService.get('DB_PASSWORD', ''),
        database: configService.get('DB_NAME', 'absensi_karyawan'),
        entities: [User, Employee, Attendance],
        synchronize: true, // Auto-create tables in development
      }),
      inject: [ConfigService],
    }),

    // Serve uploaded files (photos)
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),

    // Feature modules
    RabbitMQModule,
    NotificationModule,
    AuthModule,
    UsersModule,
    EmployeesModule,
    AttendanceModule,
  ],
})
export class AppModule {}
