import { ApiProperty } from '@nestjs/swagger';
import type { Types } from 'mongoose';
import { HallSeatDto } from '../../halls/dto/hall-response.dto.js';
import type { Booking } from '../../showings/schemas/booking.schema.js';

export class BookingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() showingId!: string;
  @ApiProperty({ type: [HallSeatDto] }) seats!: HallSeatDto[];
  @ApiProperty({ description: 'Ціна в копійках' }) totalPrice!: number;
  @ApiProperty() createdAt!: Date;

  static from(showingId: Types.ObjectId | string, booking: Booking): BookingResponseDto {
    return {
      id: booking._id.toString(),
      showingId: showingId.toString(),
      seats: booking.seats.map(({ row, seat }) => ({ row, seat })),
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
    };
  }
}
