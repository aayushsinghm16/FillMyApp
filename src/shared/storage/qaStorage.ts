import { StorageService } from './storageService';
import type { QAEntry } from '../types/qa';

export const qaStorage = new StorageService<QAEntry[]>('qaEntries', []);
