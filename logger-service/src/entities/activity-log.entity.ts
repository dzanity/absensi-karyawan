import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('activity_logs')
export class ActivityLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column()
  user_email: string;

  @Column()
  action: string;

  @Column()
  entity: string;

  @Column({ nullable: true })
  entity_id: number;

  @Column({ type: 'json', nullable: true })
  old_data: any;

  @Column({ type: 'json', nullable: true })
  new_data: any;

  @CreateDateColumn()
  created_at: Date;
}
