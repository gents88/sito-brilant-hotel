import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ReservationDocument = Reservation & Document;

@Schema({ timestamps: true })
export class Reservation {
  @Prop({ required: true })
  guestName: string;

  @Prop({ required: true })
  guestEmail: string;

  @Prop()
  guestPhone: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  time: string;

  @Prop({ required: true, min: 1 })
  numberOfGuests: number;

  @Prop()
  specialRequests: string;

  @Prop({ enum: ['pending', 'confirmed', 'rejected', 'cancelled'], default: 'pending' })
  status: string;

  @Prop()
  adminResponse: string;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
