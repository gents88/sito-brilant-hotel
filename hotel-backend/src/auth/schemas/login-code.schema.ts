import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** Codice monouso per lo scambio OAuth → token. Condiviso fra le istanze e cancellato da MongoDB alla scadenza (TTL). */
@Schema({ timestamps: false })
export class LoginCode extends Document {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  token: string;

  @Prop({ required: true, expires: 0 })
  expiresAt: Date;
}

export const LoginCodeSchema = SchemaFactory.createForClass(LoginCode);
