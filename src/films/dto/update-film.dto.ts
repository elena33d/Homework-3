import { PartialType } from '@nestjs/swagger';
import { CreateFilmDto } from './create-film.dto.js';

// skipNullProperties: false — щоб { "title": null } давало 400, а не доходило до бази.
export class UpdateFilmDto extends PartialType(CreateFilmDto, { skipNullProperties: false }) {}
