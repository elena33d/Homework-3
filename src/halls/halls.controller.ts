import {
  Controller,
  Get,
  Post,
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

import { HallsService } from './halls.service.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { HallResponseDto, HallWithSeatsResponseDto } from './dto/hall-response.dto.js';
import { ApiObjectIdParam } from '../common/api-object-id.decorator.js';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe.js';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a hall' })
  @ApiCreatedResponse({ type: HallResponseDto, description: 'Hall created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid hall data' })
  @ApiConflictResponse({ description: 'Hall name already exists' })
  create(@Body() createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all halls' })
  @ApiOkResponse({ type: [HallResponseDto], description: 'List of halls' })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiObjectIdParam()
  @ApiOperation({ summary: 'Get a hall with its seats' })
  @ApiOkResponse({ type: HallWithSeatsResponseDto, description: 'Hall with seats' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.findOne(id);
  }

  @Delete(':id')
  @ApiObjectIdParam()
  @ApiConflictResponse({
    description: 'Hall is used in existing showings',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a hall' })
  @ApiNoContentResponse({ description: 'Hall deleted successfully' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.remove(id);
  }
}
