import { ApiProperty } from '@nestjs/swagger';
import { buildSeats } from '../hall-seats.js';
import type { HallDocument } from '../schemas/hall.schema.js';

export class HallSeatDto {
  @ApiProperty() row!: number;
  @ApiProperty() seat!: number;
}

export class HallResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() rows!: number;
  @ApiProperty() seatsPerRow!: number;

  static from(hall: HallDocument): HallResponseDto {
    return { id: hall._id.toString(), name: hall.name, rows: hall.rows, seatsPerRow: hall.seatsPerRow };
  }
}

export class HallWithSeatsResponseDto extends HallResponseDto {
  @ApiProperty({ type: [HallSeatDto] }) seats!: HallSeatDto[];

  static override from(hall: HallDocument): HallWithSeatsResponseDto {
    return { ...HallResponseDto.from(hall), seats: buildSeats(hall.rows, hall.seatsPerRow) };
  }
}
