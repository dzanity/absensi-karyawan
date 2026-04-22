import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Employee } from '../../employees/entities/employee.entity.js';

@Entity('attendances')
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, { eager: true })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column()
  employee_id: number;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'datetime', nullable: true })
  clock_in: Date;

  @Column({ type: 'datetime', nullable: true })
  clock_out: Date;

  @CreateDateColumn()
  created_at: Date;
}
