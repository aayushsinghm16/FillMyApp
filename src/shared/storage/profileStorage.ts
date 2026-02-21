import { StorageService } from './storageService';
import { createEmptyProfile, type UserProfile } from '../types/profile';

export const profileStorage = new StorageService<UserProfile>(
  'profile',
  createEmptyProfile(),
);
