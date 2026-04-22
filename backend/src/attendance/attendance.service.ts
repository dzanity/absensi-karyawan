import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Attendance } from './entities/attendance.entity.js';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
  ) {}

  async clockIn(employeeId: number): Promise<Attendance> {
    const today = new Date().toISOString().split('T')[0];

    // Check if already clocked in today
    const existing = await this.attendanceRepository.findOne({
      where: { employee_id: employeeId, date: today },
    });

    if (existing && existing.clock_in) {
      throw new BadRequestException('Anda sudah absen masuk hari ini');
    }

    const attendance = this.attendanceRepository.create({
      employee_id: employeeId,
      date: today,
      clock_in: new Date(),
    });

    return this.attendanceRepository.save(attendance);
  }

  async clockOut(employeeId: number): Promise<Attendance> {
    const today = new Date().toISOString().split('T')[0];

    const attendance = await this.attendanceRepository.findOne({
      where: { employee_id: employeeId, date: today },
    });

    if (!attendance) {
      throw new BadRequestException(
        'Anda belum absen masuk hari ini, silakan absen masuk terlebih dahulu',
      );
    }

    if (attendance.clock_out) {
      throw new BadRequestException('Anda sudah absen pulang hari ini');
    }

    attendance.clock_out = new Date();
    return this.attendanceRepository.save(attendance);
  }

  async getToday(employeeId: number): Promise<Attendance | null> {
    const today = new Date().toISOString().split('T')[0];
    return this.attendanceRepository.findOne({
      where: { employee_id: employeeId, date: today },
    });
  }

  async getSummary(
    employeeId: number,
    from?: string,
    to?: string,
  ): Promise<Attendance[]> {
    // Default: from start of current month to today
    const today = new Date();
    const defaultFrom =
      from || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const defaultTo = to || today.toISOString().split('T')[0];

    return this.attendanceRepository.find({
      where: {
        employee_id: employeeId,
        date: Between(defaultFrom, defaultTo),
      },
      order: { date: 'DESC' },
    });
  }

  async getAllAttendances(from?: string, to?: string): Promise<Attendance[]> {
    const today = new Date();
    const defaultFrom =
      from || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const defaultTo = to || today.toISOString().split('T')[0];

    return this.attendanceRepository.find({
      where: {
        date: Between(defaultFrom, defaultTo),
      },
      relations: ['employee', 'employee.user'],
      order: { date: 'DESC' },
    });
  }

  formatAttendance(attendance: Attendance) {
    return {
      id: attendance.id,
      date: attendance.date,
      clock_in: attendance.clock_in,
      clock_out: attendance.clock_out,
      employee: attendance.employee
        ? {
            id: attendance.employee.id,
            name: attendance.employee.name,
            position: attendance.employee.position,
          }
        : undefined,
      created_at: attendance.created_at,
    };
  }
}
