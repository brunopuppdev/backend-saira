import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document & { id: string };

@Schema({
  timestamps: true,
  collection: 'users',
})
export class User {
  @Prop({ type: String, unique: true })
  id: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user',
  })
  role: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: String })
  avatar?: string;

  @Prop({ type: String })
  phone?: string;

  @Prop({ type: Date })
  createdAt?: Date;

  @Prop({ type: Date })
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Índices
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ isActive: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });

// Métodos virtuais
UserSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Configurar toJSON para incluir virtuals
UserSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    delete ret.password; // Nunca retornar senha
    return ret;
  },
});
