import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';
import { EmployeesService } from '../employees/employees.service.js';

@ApiTags('Attendance')
@Controller('attendance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AttendanceController {
  constructor(
    private attendanceService: AttendanceService,
    private employeesService: EmployeesService,
  ) {}

  @Post('clock-in')
  @ApiOperation({ summary: 'Clock in (absen masuk)' })
  async clockIn(@CurrentUser('id') userId: number) {
    const employee = await this.employeesService.findByUserId(userId);
    const attendance = await this.attendanceService.clockIn(employee.id);
    return this.attendanceService.formatAttendance(attendance);
  }

  @Post('clock-out')
  @ApiOperation({ summary: 'Clock out (absen pulang)' })
  async clockOut(@CurrentUser('id') userId: number) {
    const employee = await this.employeesService.findByUserId(userId);
    const attendance = await this.attendanceService.clockOut(employee.id);
    return this.attendanceService.formatAttendance(attendance);
  }

  @Get('today')
  @ApiOperation({ summary: "Get today's attendance status" })
  async getToday(@CurrentUser('id') userId: number) {
    const employee = await this.employeesService.findByUserId(userId);
    const attendance = await this.attendanceService.getToday(employee.id);
    return attendance
      ? this.attendanceService.formatAttendance(attendance)
      : null;
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get attendance summary with date range filter' })
  @ApiQuery({ name: 'from', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, description: 'End date (YYYY-MM-DD)' })
  async getSummary(
    @CurrentUser('id') userId: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const employee = await this.employeesService.findByUserId(userId);
    const attendances = await this.attendanceService.getSummary(
      employee.id,
      from,
      to,
    );
    return attendances.map((a) => this.attendanceService.formatAttendance(a));
  }

  @Get('all')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all employees attendance (admin only)' })
  @ApiQuery({ name: 'from', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, description: 'End date (YYYY-MM-DD)' })
  async getAllAttendances(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const attendances = await this.attendanceService.getAllAttendances(
      from,
      to,
    );
    return attendances.map((a) => this.attendanceService.formatAttendance(a));
  }
}
