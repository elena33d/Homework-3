import { ApiProperty } from '@nestjs/swagger';
import { ShowingListItemDto } from './showing-response.dto.js';

export class ShowingsPageResponseDto {
  @ApiProperty({ type: [ShowingListItemDto] }) items!: ShowingListItemDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
}
