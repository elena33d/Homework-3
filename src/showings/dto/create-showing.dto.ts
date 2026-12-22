import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsISO8601, Matches, IsString, Min } from 'class-validator';

import { OBJECT_ID_EXAMPLE, OBJECT_ID_FORMAT, OBJECT_ID_PATTERN } from '../../common/parse-object-id.pipe.js';

export class CreateShowingDto {
  @ApiProperty({ example: OBJECT_ID_EXAMPLE, description: OBJECT_ID_FORMAT })
  @Matches(OBJECT_ID_PATTERN, { message: `$property must be an ${OBJECT_ID_FORMAT}` })
  filmId: string;

  @ApiProperty({ example: OBJECT_ID_EXAMPLE, description: OBJECT_ID_FORMAT })
  @Matches(OBJECT_ID_PATTERN, { message: `$property must be an ${OBJECT_ID_FORMAT}` })
  hallId: string;

  @ApiProperty({
    example: '2027-12-20T18:00:00.000Z',
    description: 'Start date and time, ISO 8601, must be in the future',
  })
  @IsString()
  @IsISO8601({ strict: true })
  startsAt: string;

  @ApiProperty({
    example: 12500,
    description: 'Ticket price in kopecks (positive integer)',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  price: number;
}
