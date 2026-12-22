import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types, type HydratedDocument } from 'mongoose';
import { Film } from '../../films/schemas/film.schema.js';
import { Hall } from '../../halls/schemas/hall.schema.js';
import { Booking, BookingSchema } from './booking.schema.js';
import { ShowingSeat, ShowingSeatSchema } from './showing-seat.schema.js';

@Schema({ collection: 'showings', versionKey: false })
export class Showing {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Film.name, required: true })
  film!: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Hall.name, required: true })
  hall!: Types.ObjectId;

  @Prop({ type: Date, required: true })
  startsAt!: Date;

  @Prop({ type: Number, required: true, min: 1 })
  price!: number;

  @Prop({ type: [ShowingSeatSchema], default: [] })
  seats!: ShowingSeat[];

  @Prop({ type: [BookingSchema], default: [] })
  bookings!: Booking[];
}

export type ShowingDocument = HydratedDocument<Showing>;
export const ShowingSchema = SchemaFactory.createForClass(Showing);

ShowingSchema.index({ startsAt: 1, _id: 1 });
ShowingSchema.index({ film: 1, startsAt: 1, _id: 1 });
ShowingSchema.index({ hall: 1 });
ShowingSchema.index({ 'bookings._id': 1 });
