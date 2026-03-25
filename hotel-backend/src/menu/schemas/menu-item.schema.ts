import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MenuItemDocument = MenuItem & Document;

@Schema({ timestamps: true })
export class MenuItem {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({
    enum: ['antipasto', 'primo', 'secondo', 'dolce', 'bevande', 'vino'],
    required: true,
  })
  category: string;

  @Prop({ type: [String], default: [] })
  allergens: string[];

  @Prop()
  image: string;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ default: false })
  isVegetarian: boolean;

  @Prop({ default: false })
  isVegan: boolean;
}

export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);
