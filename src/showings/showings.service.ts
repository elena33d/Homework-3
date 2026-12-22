import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter } from 'mongoose';
import { FilmsService } from '../films/films.service.js';
import { buildSeats } from '../halls/hall-seats.js';
import { HallsService } from '../halls/halls.service.js';
import { CreateShowingDto } from './dto/create-showing.dto.js';
import { FindShowingsQueryDto } from './dto/find-showings-query.dto.js';
import {
  CreatedShowingResponseDto,
  ShowingListItemDto,
  ShowingSeatResponseDto,
  type PopulatedShowing,
} from './dto/showing-response.dto.js';
import { ShowingsPageResponseDto } from './dto/showings-page-response.dto.js';
import { Showing } from './schemas/showing.schema.js';

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(dto: CreateShowingDto): Promise<CreatedShowingResponseDto> {
    if (!(await this.filmsService.exists(dto.filmId))) {
      throw new BadRequestException(`Film with id ${dto.filmId} not found`);
    }
    const hall = await this.hallsService.findById(dto.hallId);
    if (!hall) throw new BadRequestException(`Hall with id ${dto.hallId} not found`);

    const startsAt = new Date(dto.startsAt);
    if (!Number.isFinite(startsAt.getTime())) throw new BadRequestException('startsAt must be a valid ISO 8601 date');
    if (startsAt.getTime() <= Date.now()) throw new BadRequestException('startsAt must not be in the past');

    const showing = await this.showings.create({
      film: dto.filmId,
      hall: hall._id,
      startsAt,
      price: dto.price,
      seats: buildSeats(hall.rows, hall.seatsPerRow).map((seat) => ({ ...seat, bookingId: null })),
      bookings: [],
    });
    return CreatedShowingResponseDto.from(showing);
  }

  async findAll({ filmId, date, page, limit, sort }: FindShowingsQueryDto): Promise<ShowingsPageResponseDto> {
    const filter: QueryFilter<Showing> = {};
    if (filmId) filter.film = filmId;
    if (date) {
      // доба рахується за UTC
      const start = new Date(`${date}T00:00:00.000Z`);
      filter.startsAt = { $gte: start, $lt: new Date(start.getTime() + DAY_MS) };
    }

    const [showings, total] = await Promise.all([
      this.showings
        .find(filter)
        .select('-seats -bookings')
        .sort({ startsAt: sort === 'desc' ? -1 : 1, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('film', 'title')
        .populate('hall', 'name')
        .lean<PopulatedShowing[]>(),
      this.showings.countDocuments(filter),
    ]);

    return { items: showings.map((s) => ShowingListItemDto.from(s)), total, page, limit };
  }

  async findOne(id: string): Promise<ShowingListItemDto> {
    const showing = await this.showings
      .findById(id)
      .select('-seats -bookings')
      .populate('film', 'title')
      .populate('hall', 'name')
      .lean<PopulatedShowing>();
    if (!showing) throw new NotFoundException('Showing not found');
    return ShowingListItemDto.from(showing);
  }

  async getSeats(id: string): Promise<ShowingSeatResponseDto[]> {
    const showing = await this.showings.findById(id).select('seats').lean();
    if (!showing) throw new NotFoundException('Showing not found');
    return showing.seats.map(({ row, seat, bookingId }) => ({ row, seat, isBooked: bookingId !== null }));
  }
}
