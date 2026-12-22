import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { FilmsService } from './films.service.js';
import { CreateFilmDto } from './dto/create-film.dto.js';
import { UpdateFilmDto } from './dto/update-film.dto.js';
import { FilmResponseDto } from './dto/film-response.dto.js';
import { ApiObjectIdParam } from '../common/api-object-id.decorator.js';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe.js';

@ApiTags('Films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a film' })
  @ApiCreatedResponse({ type: FilmResponseDto, description: 'Film created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid film data' })
  create(@Body() createFilmDto: CreateFilmDto) {
    return this.filmsService.create(createFilmDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all films' })
  @ApiOkResponse({ type: [FilmResponseDto], description: 'List of films' })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiObjectIdParam()
  @ApiOperation({ summary: 'Get a film by ID' })
  @ApiOkResponse({ type: FilmResponseDto, description: 'Film found' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiObjectIdParam()
  @ApiOperation({ summary: 'Update a film' })
  @ApiOkResponse({ type: FilmResponseDto, description: 'Film updated successfully' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiBadRequestResponse({ description: 'Invalid data or ObjectId format' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateFilmDto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, updateFilmDto);
  }

  @Delete(':id')
  @ApiObjectIdParam()
  @ApiConflictResponse({
    description: 'Film is used in existing showings',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a film' })
  @ApiNoContentResponse({ description: 'Film deleted successfully' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.remove(id);
  }
}
