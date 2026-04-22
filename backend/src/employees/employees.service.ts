import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { UsersService } from '../users/users.service.js';
import { UserRole } from '../users/entities/user.entity.js';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service.js';
import { NotificationGateway } from '../notification/notification.gateway.js';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
    private usersService: UsersService,
    private rabbitMQService: RabbitMQService,
    private notificationGateway: NotificationGateway,
  ) {}

  async findAll(): Promise<Employee[]> {
    return this.employeesRepository.find({ relations: ['user'] });
  }

  async findById(id: number): Promise<Employee> {
    const employee = await this.employeesRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!employee) {
      throw new NotFoundException('Karyawan tidak ditemukan');
    }
    return employee;
  }

  async findByUserId(userId: number): Promise<Employee> {
    const employee = await this.employeesRepository.findOne({
      where: { user_id: userId },
      relations: ['user'],
    });
    if (!employee) {
      throw new NotFoundException('Profil karyawan tidak ditemukan');
    }
    return employee;
  }

  async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    // Create user account first
    const existingUser = await this.usersService.findByEmail(
      createEmployeeDto.email,
    );
    if (existingUser) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user = await this.usersService.create(
      createEmployeeDto.email,
      createEmployeeDto.password,
      UserRole.EMPLOYEE,
    );

    const employee = this.employeesRepository.create({
      user_id: user.id,
      name: createEmployeeDto.name,
      position: createEmployeeDto.position,
      phone: createEmployeeDto.phone ?? null,
    });

    const saved = await this.employeesRepository.save(employee);
    return saved as Employee;
  }

  async update(
    id: number,
    updateEmployeeDto: UpdateEmployeeDto,
  ): Promise<Employee> {
    const employee = await this.findById(id);
    const oldData = { ...employee };

    if (updateEmployeeDto.name) {
      employee.name = updateEmployeeDto.name;
    }
    if (updateEmployeeDto.position) {
      employee.position = updateEmployeeDto.position;
    }
    if (updateEmployeeDto.phone !== undefined) {
      employee.phone = updateEmployeeDto.phone;
    }
    if (updateEmployeeDto.password) {
      await this.usersService.updatePassword(
        employee.user_id,
        updateEmployeeDto.password,
      );
    }

    const updatedEmployee = await this.employeesRepository.save(employee);
    return updatedEmployee;
  }

  async updateOwnProfile(
    userId: number,
    updateData: { phone?: string; password?: string },
    photoPath?: string,
  ): Promise<Employee> {
    const employee = await this.findByUserId(userId);
    const oldData = {
      phone: employee.phone,
      photo: employee.photo,
    };

    if (updateData.phone !== undefined) {
      employee.phone = updateData.phone;
    }
    if (photoPath) {
      employee.photo = photoPath;
    }
    if (updateData.password) {
      await this.usersService.updatePassword(
        employee.user_id,
        updateData.password,
      );
    }

    const updatedEmployee = await this.employeesRepository.save(employee);

    // Emit events for profile update
    const newData = {
      phone: updatedEmployee.phone,
      photo: updatedEmployee.photo,
    };

    // Send realtime notification to admin via Socket.IO
    this.notificationGateway.sendToAdmins('profile_updated', {
      employeeId: updatedEmployee.id,
      employeeName: updatedEmployee.name,
      message: `${updatedEmployee.name} telah mengupdate profilnya`,
      changes: {
        old: oldData,
        new: newData,
        passwordChanged: !!updateData.password,
      },
      timestamp: new Date().toISOString(),
    });

    // Publish to RabbitMQ for logging
    this.rabbitMQService.publishLog({
      userId: userId,
      userEmail: employee.user?.email || '',
      action: 'PROFILE_UPDATED',
      entity: 'employee',
      entityId: updatedEmployee.id,
      oldData: oldData,
      newData: newData,
    });

    return updatedEmployee;
  }

  async updatePhoto(userId: number, photoPath: string): Promise<Employee> {
    const employee = await this.findByUserId(userId);
    const oldPhoto = employee.photo;
    employee.photo = photoPath;
    const updated = await this.employeesRepository.save(employee);

    // Emit events
    this.notificationGateway.sendToAdmins('profile_updated', {
      employeeId: updated.id,
      employeeName: updated.name,
      message: `${updated.name} telah mengupdate foto profilnya`,
      changes: { old: { photo: oldPhoto }, new: { photo: photoPath } },
      timestamp: new Date().toISOString(),
    });

    this.rabbitMQService.publishLog({
      userId: userId,
      userEmail: employee.user?.email || '',
      action: 'PHOTO_UPDATED',
      entity: 'employee',
      entityId: updated.id,
      oldData: { photo: oldPhoto },
      newData: { photo: photoPath },
    });

    return updated;
  }

  async delete(id: number): Promise<void> {
    const employee = await this.findById(id);
    await this.employeesRepository.remove(employee);
  }

  formatEmployee(employee: Employee) {
    return {
      id: employee.id,
      name: employee.name,
      email: employee.user?.email,
      photo: employee.photo,
      position: employee.position,
      phone: employee.phone,
      created_at: employee.created_at,
      updated_at: employee.updated_at,
    };
  }
}
