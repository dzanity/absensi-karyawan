import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { EmployeesService } from './employees.service.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

const photoStorage = diskStorage({
  destination: './uploads/photos',
  filename: (req, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    callback(null, `photo-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

@ApiTags('Employees')
@Controller('employees')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EmployeesController {
  constructor(private employeesService: EmployeesService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all employees (admin only)' })
  async findAll() {
    const employees = await this.employeesService.findAll();
    return employees.map((e) => this.employeesService.formatEmployee(e));
  }

  @Get('me')
  @ApiOperation({ summary: 'Get own employee profile' })
  async getMyProfile(@CurrentUser('id') userId: number) {
    const employee = await this.employeesService.findByUserId(userId);
    return this.employeesService.formatEmployee(employee);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const employee = await this.employeesService.findById(id);
    return this.employeesService.formatEmployee(employee);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create new employee (admin only)' })
  async create(@Body() createEmployeeDto: CreateEmployeeDto) {
    const employee = await this.employeesService.create(createEmployeeDto);
    return this.employeesService.formatEmployee(employee);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update employee by ID (admin only)' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ) {
    const employee = await this.employeesService.update(id, updateEmployeeDto);
    return this.employeesService.formatEmployee(employee);
  }

  @Patch('me/profile')
  @ApiOperation({ summary: 'Update own profile (phone, password)' })
  async updateMyProfile(
    @CurrentUser('id') userId: number,
    @Body() updateData: { phone?: string; password?: string },
  ) {
    const employee = await this.employeesService.updateOwnProfile(
      userId,
      updateData,
    );
    return this.employeesService.formatEmployee(employee);
  }

  @Post('me/photo')
  @UseInterceptors(FileInterceptor('photo', { storage: photoStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload own profile photo' })
  async uploadPhoto(
    @CurrentUser('id') userId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const photoPath = `/uploads/photos/${file.filename}`;
    const employee = await this.employeesService.updatePhoto(
      userId,
      photoPath,
    );
    return this.employeesService.formatEmployee(employee);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete employee (admin only)' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.employeesService.delete(id);
    return { message: 'Karyawan berhasil dihapus' };
  }
}
