import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Showing, ShowingSchema } from '../showings/schemas/showing.schema.js';
import { HallsController } from './halls.controller.js';
import { HallsService } from './halls.service.js';
import { Hall, HallSchema } from './schemas/hall.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Hall.name, schema: HallSchema },
      { name: Showing.name, schema: ShowingSchema },
    ]),
  ],
  controllers: [HallsController],
  providers: [HallsService],
  exports: [HallsService],
})
export class HallsModule {}
