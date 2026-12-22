import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Booking } from '../showings/schemas/booking.schema.js';
import { Showing } from '../showings/schemas/showing.schema.js';
import { BookingResponseDto } from './dto/booking-response.dto.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(@InjectModel(Showing.name) private readonly showings: Model<Showing>) {}

  async findAll(): Promise<BookingResponseDto[]> {
    const rows = await this.showings.aggregate<{ _id: Types.ObjectId; bookings: Booking }>([
      { $unwind: '$bookings' },
      { $sort: { 'bookings.createdAt': 1, 'bookings._id': 1 } },
      { $project: { bookings: 1 } },
    ]);
    return rows.map((row) => BookingResponseDto.from(row._id, row.bookings));
  }

  async findByShowing(showingId: string): Promise<BookingResponseDto[]> {
    const showing = await this.showings.findById(showingId).select('bookings').lean();
    if (!showing) throw new NotFoundException('Showing not found');
    return showing.bookings.map((booking) => BookingResponseDto.from(showingId, booking));
  }

  async create(showingId: string, dto: CreateBookingDto): Promise<BookingResponseDto> {
    // Читаємо лише те, що не змінюється: ціну та зал. Місця тут НЕ читаємо.
    const showing = await this.showings
      .findById(showingId)
      .select('price hall')
      .populate<{ hall: { rows: number; seatsPerRow: number } }>('hall', 'rows seatsPerRow')
      .lean();
    if (!showing) throw new NotFoundException('Showing not found');

    for (const { row, seat } of dto.seats) {
      if (row > showing.hall.rows || seat > showing.hall.seatsPerRow) {
        throw new BadRequestException(`Seat row ${row}, seat ${seat} does not exist in the hall`);
      }
    }

    const booking: Booking = {
      _id: new Types.ObjectId(),
      seats: dto.seats.map(({ row, seat }) => ({ row, seat })),
      totalPrice: showing.price * dto.seats.length,
      createdAt: new Date(),
    };

    // Одне атомарне оновлення: перевірка "всі місця вільні" + їх зайняття + запис бронювання
    const result = await this.showings.updateOne(
      {
        _id: showingId,
        $and: booking.seats.map(({ row, seat }) => ({
          seats: { $elemMatch: { row, seat, bookingId: null } },
        })),
      },
      {
        $set: { 'seats.$[target].bookingId': booking._id },
        $push: { bookings: booking },
      },
      {
        arrayFilters: [{ $or: booking.seats.map(({ row, seat }) => ({ 'target.row': row, 'target.seat': seat })) }],
      },
    );
    if (result.matchedCount === 0) throw new ConflictException('One or more seats are already booked');

    return BookingResponseDto.from(showingId, booking);
  }

  async remove(id: string): Promise<void> {
    const bookingId = new Types.ObjectId(id);
    const result = await this.showings.updateOne(
      { 'bookings._id': bookingId },
      {
        $set: { 'seats.$[target].bookingId': null },
        $pull: { bookings: { _id: bookingId } },
      },
      { arrayFilters: [{ 'target.bookingId': bookingId }] },
    );
    if (result.matchedCount === 0) throw new NotFoundException('Booking not found');
  }
}
