import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, mongo } from 'mongoose';
import { Showing } from '../showings/schemas/showing.schema.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { HallResponseDto, HallWithSeatsResponseDto } from './dto/hall-response.dto.js';
import { Hall, type HallDocument } from './schemas/hall.schema.js';

const DUPLICATE_KEY = 11000;

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name) private readonly halls: Model<Hall>,
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
  ) {}

  async create(dto: CreateHallDto): Promise<HallResponseDto> {
    try {
      return HallResponseDto.from(await this.halls.create(dto));
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY) {
        throw new ConflictException('Hall with this name already exists');
      }
      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.halls.find();
    return halls.map((hall) => HallResponseDto.from(hall));
  }

  findById(id: string): Promise<HallDocument | null> {
    return this.halls.findById(id).exec();
  }

  async findOne(id: string): Promise<HallWithSeatsResponseDto> {
    const hall = await this.findById(id);
    if (!hall) throw new NotFoundException('Hall not found');
    return HallWithSeatsResponseDto.from(hall);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.halls.exists({ _id: id }))) throw new NotFoundException('Hall not found');
    if (await this.showings.exists({ hall: id })) {
      throw new ConflictException('Hall is used in existing showings');
    }
    await this.halls.deleteOne({ _id: id });
  }
}
