import { ApiProperty } from '@nestjs/swagger';
import type { Types } from 'mongoose';
import type { ShowingDocument } from '../schemas/showing.schema.js';

/** Сеанс після populate('film', 'title') і populate('hall', 'name') */
export interface PopulatedShowing {
  _id: Types.ObjectId;
  film: { title: string };
  hall: { name: string };
  startsAt: Date;
  price: number;
}

export class CreatedShowingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() filmId!: string;
  @ApiProperty() hallId!: string;
  @ApiProperty() startsAt!: Date;
  @ApiProperty() price!: number;

  static from(showing: ShowingDocument): CreatedShowingResponseDto {
    return {
      id: showing._id.toString(),
      filmId: showing.film.toString(),
      hallId: showing.hall.toString(),
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }
}

export class ShowingListItemDto {
  @ApiProperty() id!: string;
  @ApiProperty() filmTitle!: string;
  @ApiProperty() hallName!: string;
  @ApiProperty() startsAt!: Date;
  @ApiProperty() price!: number;

  static from(showing: PopulatedShowing): ShowingListItemDto {
    return {
      id: showing._id.toString(),
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }
}

export class ShowingSeatResponseDto {
  @ApiProperty() row!: number;
  @ApiProperty() seat!: number;
  @ApiProperty() isBooked!: boolean;
}
