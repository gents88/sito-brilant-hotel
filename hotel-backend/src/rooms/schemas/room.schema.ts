import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RoomDocument = Room & Document;

@Schema({ timestamps: true })
export class Room {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  pricePerNight: number;

  @Prop({ required: true })
  capacity: number;

  @Prop({
    enum: ['single', 'double', 'suite', 'deluxe', 'family'],
    required: true,
  })
  type: string;

  @Prop({ type: [String], default: [] })
  amenities: string[];

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ min: 1, max: 10 })
  roomNumber: number;

  @Prop({ default: 0, min: 0, max: 5 })
  rating: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const RoomSchema = SchemaFactory.createForClass(Room);
