import type { UserProfile } from './profile';
import type { QAEntry } from './qa';
import type { PageFillSummary } from './form';

// Messages from popup/options → background
export type BackgroundMessage =
  | { type: 'GET_PROFILE' }
  | { type: 'SAVE_PROFILE'; payload: UserProfile }
  | { type: 'GET_QA_DATABASE' }
  | { type: 'SAVE_QA_ENTRY'; payload: QAEntry }
  | { type: 'DELETE_QA_ENTRY'; payload: { id: string } }
  | { type: 'GET_SETTINGS' }
  | { type: 'SAVE_SETTINGS'; payload: ExtensionSettings }
  | { type: 'GENERATE_QA'; payload: { questionIds?: string[] } }
  | { type: 'FILL_PAGE' }
  | { type: 'PARSE_LINKEDIN'; payload: { text: string } };

// Messages from background → content script
export type ContentMessage =
  | { type: 'DETECT_FIELDS' }
  | { type: 'FILL_FIELDS'; payload: { qaEntries: QAEntry[]; profile: UserProfile } }
  | { type: 'GET_FILL_STATUS' };

// Responses
export type MessageResponse<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

export interface ExtensionSettings {
  apiKey: string;
  autoDetect: boolean;
  showFloatingPanel: boolean;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  apiKey: '',
  autoDetect: true,
  showFloatingPanel: true,
};
