import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;
export const OBJECT_ID_EXAMPLE = '665f1c2ab4e8d3a1f0c9b7e1';
export const OBJECT_ID_FORMAT = 'ObjectId: 24 hex characters (0-9, a-f)';

/** Відсіює некоректний ідентифікатор ДО звернення до бази. */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!OBJECT_ID_PATTERN.test(value)) {
      throw new BadRequestException(`Invalid id "${value}". Expected ${OBJECT_ID_FORMAT}`);
    }
    return value;
  }
}
