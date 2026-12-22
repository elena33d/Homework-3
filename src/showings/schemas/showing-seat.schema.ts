import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
export class ShowingSeat {
  @Prop({ type: Number, required: true })
  row!: number;

  @Prop({ type: Number, required: true })
  seat!: number;

  /** null — місце вільне; це єдине джерело істини про зайнятість */
  @Prop({ type: MongooseSchema.Types.ObjectId, default: null })
  bookingId!: Types.ObjectId | null;
}

export const ShowingSeatSchema = SchemaFactory.createForClass(ShowingSeat);
