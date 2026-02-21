import { StorageService } from './storageService';
import { DEFAULT_SETTINGS, type ExtensionSettings } from '../types/messages';

export const settingsStorage = new StorageService<ExtensionSettings>(
  'settings',
  DEFAULT_SETTINGS,
);
