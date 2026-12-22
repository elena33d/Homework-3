import { ApiProperty } from '@nestjs/swagger';
import type { FilmDocument } from '../schemas/film.schema.js';

export class FilmResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() durationMinutes!: number;
  @ApiProperty() releaseYear!: number;

  static from(film: FilmDocument): FilmResponseDto {
    return {
      id: film._id.toString(),
      title: film.title,
      durationMinutes: film.durationMinutes,
      releaseYear: film.releaseYear,
    };
  }
}
