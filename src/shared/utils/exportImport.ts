import { profileStorage } from '../storage/profileStorage';
import { qaStorage } from '../storage/qaStorage';
import { settingsStorage } from '../storage/settingsStorage';
import type { UserProfile } from '../types/profile';
import type { QAEntry } from '../types/qa';
import type { ExtensionSettings } from '../types/messages';

interface ExportData {
  version: 1;
  exportedAt: string;
  profile: UserProfile;
  qaEntries: QAEntry[];
  settings: ExtensionSettings;
}

export async function exportData(): Promise<void> {
  const [profile, qaEntries, settings] = await Promise.all([
    profileStorage.get(),
    qaStorage.get(),
    settingsStorage.get(),
  ]);

  // Strip API key from export for safety
  const safeSettings = { ...settings, apiKey: '' };

  const data: ExportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    qaEntries,
    settings: safeSettings,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);

  const a = document.createElement('a');
  a.href = url;
  a.download = `fillmyapp-backup-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importData(file: File): Promise<{ imported: boolean; error?: string }> {
  try {
    const text = await file.text();
    const data: ExportData = JSON.parse(text);

    if (!data.version || !data.profile || !data.qaEntries) {
      return { imported: false, error: 'Invalid backup file format' };
    }

    await Promise.all([
      profileStorage.set(data.profile),
      qaStorage.set(data.qaEntries),
      // Don't overwrite API key — merge settings but keep existing key
      settingsStorage.get().then((current) =>
        settingsStorage.set({
          ...data.settings,
          apiKey: current.apiKey || data.settings.apiKey,
        }),
      ),
    ]);

    return { imported: true };
  } catch {
    return { imported: false, error: 'Failed to parse backup file' };
  }
}
