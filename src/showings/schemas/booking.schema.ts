import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
export class BookedSeat {
  @Prop({ type: Number, required: true })
  row!: number;

  @Prop({ type: Number, required: true })
  seat!: number;
}

export const BookedSeatSchema = SchemaFactory.createForClass(BookedSeat);

@Schema()
export class Booking {
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  _id!: Types.ObjectId;

  @Prop({ type: [BookedSeatSchema], required: true })
  seats!: BookedSeat[];

  @Prop({ type: Number, required: true })
  totalPrice!: number;

  @Prop({ type: Date, required: true })
  createdAt!: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
