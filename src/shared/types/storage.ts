export interface StorageSchema {
  profile: import('./profile').UserProfile;
  qaEntries: import('./qa').QAEntry[];
  settings: import('./messages').ExtensionSettings;
}

export type StorageKey = keyof StorageSchema;
