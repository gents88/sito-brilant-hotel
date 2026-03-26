import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Room', required: true })
  roomId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  guestName: string;

  @Prop({ required: true })
  guestEmail: string;

  @Prop()
  guestPhone: string;

  @Prop({ required: true })
  checkIn: Date;

  @Prop({ required: true })
  checkOut: Date;

  @Prop({ required: true })
  numberOfGuests: number;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ enum: ['pending', 'confirmed', 'rejected', 'cancelled'], default: 'pending' })
  status: string;

  @Prop()
  specialRequests: string;

  @Prop()
  adminResponse: string;

  @Prop()
  adminNotes: string;

  @Prop({ enum: ['paypal', 'iban', 'card', 'hotel'], default: 'hotel' })
  paymentMethod: string;

  @Prop({ enum: ['pending', 'paid', 'failed'], default: 'pending' })
  paymentStatus: string;

  @Prop({ type: Object, default: {} })
  paymentDetails: Record<string, any>;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
