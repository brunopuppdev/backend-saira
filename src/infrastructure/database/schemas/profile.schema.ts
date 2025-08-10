import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProfileDocument = Profile & Document;

interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
}

interface Privacy {
  profileVisibility: 'public' | 'private' | 'friends';
  showEmail: boolean;
  showPhone: boolean;
  allowMessages: boolean;
}

interface UserPreferences {
  theme?: 'light' | 'dark';
  language?: string;
  notifications?: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  timezone?: string;
}

@Schema({
  timestamps: true,
  collection: 'profiles',
})
export class Profile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @Prop({ type: String, trim: true })
  bio?: string;

  @Prop({ type: String, trim: true })
  location?: string;

  @Prop({ type: String, trim: true })
  website?: string;

  @Prop({ type: String, trim: true })
  company?: string;

  @Prop({ type: String, trim: true })
  position?: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ type: [String], default: [] })
  interests: string[];

  @Prop({
    type: Object,
    default: {
      github: '',
      linkedin: '',
      twitter: '',
      instagram: '',
    },
  })
  socialLinks: SocialLinks;

  @Prop({
    type: Object,
    default: {
      profileVisibility: 'public',
      showEmail: false,
      showPhone: false,
      allowMessages: true,
    },
  })
  privacy: Privacy;

  @Prop({ type: Object })
  preferences?: UserPreferences;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);

// Índices
ProfileSchema.index({ userId: 1 }, { unique: true });
ProfileSchema.index({ 'privacy.profileVisibility': 1 });
ProfileSchema.index({ skills: 1 });
ProfileSchema.index({ location: 1 });

// Virtual para id
ProfileSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Configurar toJSON
ProfileSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
