import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VisitDocument = Visit & Document;

@Schema({ timestamps: true })
export class Visit {
  @Prop({ required: true })
  ip: string;

  @Prop()
  country: string;

  @Prop()
  city: string;

  @Prop()
  path: string;

  @Prop({ enum: ['direct', 'search', 'social', 'referral'], default: 'direct' })
  source: string;

  @Prop()
  userAgent: string;
}

export const VisitSchema = SchemaFactory.createForClass(Visit);
