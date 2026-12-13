import { ImageRefMongoSchema } from '@/lib/database/schema-helpers';
import { createSingletonModel, createSingletonRepository } from '@/lib/crud/singleton-repository';
import { AVAILABILITY, type Profile } from './profile.schema';

export const ProfileModel = createSingletonModel('Profile', {
  name: { type: String, required: true, maxlength: 100 },
  headline: { type: String, required: true, maxlength: 140 },
  currentStatus: { type: String, default: '' },
  intro: { type: String, default: '' },
  bio: { type: String, default: '' },
  philosophy: { type: String, default: '' },
  objectives: { type: String, default: '' },
  interests: { type: [String], default: [] },
  strengths: { type: [String], default: [] },
  keySkills: { type: [String], default: [] },
  location: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  whatsapp: {
    number: { type: String, default: '' },
    message: { type: String, default: '' },
    floatingButton: { type: Boolean, default: true },
  },
  availability: {
    status: { type: String, enum: AVAILABILITY, default: 'open' },
    label: { type: String, default: '' },
  },
  languages: { type: [{ name: String, level: String, _id: false }], default: [] },
  avatar: { type: ImageRefMongoSchema, default: null },
  cover: { type: ImageRefMongoSchema, default: null },
  yearsOfExperience: { type: String, default: '' },
});

export const profileRepository = createSingletonRepository<Profile>(ProfileModel);
