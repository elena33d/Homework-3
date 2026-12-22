import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Showing } from '../showings/schemas/showing.schema.js';
import { CreateFilmDto } from './dto/create-film.dto.js';
import { FilmResponseDto } from './dto/film-response.dto.js';
import { UpdateFilmDto } from './dto/update-film.dto.js';
import { Film, type FilmDocument } from './schemas/film.schema.js';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name) private readonly films: Model<Film>,
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
  ) {}

  async create(dto: CreateFilmDto): Promise<FilmResponseDto> {
    return FilmResponseDto.from(await this.films.create(dto));
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.films.find();
    return films.map((film) => FilmResponseDto.from(film));
  }

  async exists(id: string): Promise<boolean> {
    return (await this.films.exists({ _id: id })) !== null;
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    return this.toResponse(await this.films.findById(id));
  }

  async update(id: string, dto: UpdateFilmDto): Promise<FilmResponseDto> {
    const film = await this.films.findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after', runValidators: true });
    return this.toResponse(film);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.exists(id))) throw new NotFoundException('Film not found');
    // MongoDB не має зовнішніх ключів — перевіряємо залежні сеанси самі
    if (await this.showings.exists({ film: id })) {
      throw new ConflictException('Film is used in existing showings');
    }
    await this.films.deleteOne({ _id: id });
  }

  private toResponse(film: FilmDocument | null): FilmResponseDto {
    if (!film) throw new NotFoundException('Film not found');
    return FilmResponseDto.from(film);
  }
}
