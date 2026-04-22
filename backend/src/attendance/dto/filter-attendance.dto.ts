import { IsOptional, IsDateString } from 'class-validator';

export class FilterAttendanceDto {
  @IsDateString()
  @IsOptional()
  from?: string;

  @IsDateString()
  @IsOptional()
  to?: string;
}
