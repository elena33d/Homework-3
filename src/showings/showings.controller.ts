import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiQuery,
} from '@nestjs/swagger';

import { CreateShowingDto } from './dto/create-showing.dto.js';
import { FindShowingsQueryDto } from './dto/find-showings-query.dto.js';
import { ShowingsPageResponseDto } from './dto/showings-page-response.dto.js';
import { CreatedShowingResponseDto, ShowingListItemDto, ShowingSeatResponseDto } from './dto/showing-response.dto.js';
import { ApiObjectIdParam } from '../common/api-object-id.decorator.js';
import { OBJECT_ID_FORMAT, ParseObjectIdPipe } from '../common/parse-object-id.pipe.js';
import { ShowingsService } from './showings.service.js';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a showing' })
  @ApiCreatedResponse({ type: CreatedShowingResponseDto, description: 'Showing created' })
  @ApiBadRequestResponse({
    description:
      'Film/hall not found, invalid ObjectId, invalid or past startsAt, or invalid price',
  })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List showings (optionally by film and/or day)' })
  @ApiQuery({ name: 'filmId', required: false, description: OBJECT_ID_FORMAT })
  @ApiQuery({ name: 'date', required: false, example: '2027-12-20' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'sort', required: false, enum: ['asc', 'desc'] })
  @ApiOkResponse({ type: ShowingsPageResponseDto, description: 'Paginated showings with film and hall names' })
  @ApiBadRequestResponse({ description: 'Invalid filmId, date, page, limit or sort' })
  findAll(@Query() query: FindShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a showing' })
  @ApiObjectIdParam()
  @ApiOkResponse({ type: ShowingListItemDto, description: 'Showing with film title and hall name' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.findOne(id);
  }

  @Get(':id/seats')
  @ApiOperation({ summary: 'Seat map of the showing with booked flags' })
  @ApiObjectIdParam()
  @ApiOkResponse({ type: [ShowingSeatResponseDto], description: 'Seats with isBooked flag' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  getSeats(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.getSeats(id);
  }
}
