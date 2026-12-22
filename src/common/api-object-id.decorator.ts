import { ApiParam } from '@nestjs/swagger';
import { OBJECT_ID_EXAMPLE, OBJECT_ID_FORMAT, OBJECT_ID_PATTERN } from './parse-object-id.pipe.js';

export const ApiObjectIdParam = () =>
  ApiParam({
    name: 'id',
    description: OBJECT_ID_FORMAT,
    example: OBJECT_ID_EXAMPLE,
    schema: { type: 'string', pattern: OBJECT_ID_PATTERN.source },
  });
