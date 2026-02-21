import { useEffect, useState } from 'react';
import { ProfileForm } from '../components/ProfileForm';
import { LinkedInImport } from '../components/LinkedInImport';
import { profileStorage } from '@shared/storage/profileStorage';
import { settingsStorage } from '@shared/storage/settingsStorage';
import { createEmptyProfile, type UserProfile } from '@shared/types/profile';
import { mergeProfiles, type ParsedLinkedInData } from '@shared/utils/linkedinParser';
import { v4 as uuid } from 'uuid';

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showLinkedIn, setShowLinkedIn] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  useEffect(() => {
    profileStorage.get().then((p) => {
      if (!p.id) {
        setProfile({ ...createEmptyProfile(), id: uuid() });
      } else {
        setProfile(p);
      }
    });
  }, []);

  const handleSave = async (updated: UserProfile) => {
    setSaveStatus('saving');
    const withTimestamp = { ...updated, lastUpdated: Date.now() };

    // Send to background — it handles storage + auto Q&A generation
    try {
      await chrome.runtime.sendMessage({ type: 'SAVE_PROFILE', payload: withTimestamp });
    } catch {
      // Fallback: save directly if background isn't available (e.g. during development)
      await profileStorage.set(withTimestamp);
    }

    setProfile(withTimestamp);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleLinkedInImport = async (data: ParsedLinkedInData) => {
    if (!profile) return;
    const merged = mergeProfiles(profile, data);
    setShowLinkedIn(false);
    await handleSave(merged);
  };

  if (!profile) {
    return <p className="text-gray-500">Loading profile...</p>;
  }

  return (
    <div>
      {saveStatus === 'saved' && (
        <div className="mb-4 rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Profile saved successfully! Q&A entries updated.
        </div>
      )}

      {apiKeyMissing && (
        <div className="mb-4 rounded-md bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          <strong>API key required.</strong> LinkedIn import uses AI to extract your data.
          Go to the <strong>Settings</strong> tab, add your Anthropic API key, and click <strong>Save Settings</strong> first.
        </div>
      )}

      <div className="mb-4 flex items-center justify-end">
        <button
          onClick={async () => {
            const settings = await settingsStorage.get();
            if (!settings.apiKey) {
              setApiKeyMissing(true);
              return;
            }
            setApiKeyMissing(false);
            setShowLinkedIn(true);
          }}
          className="inline-flex items-center gap-2 rounded-md border border-indigo-300 bg-white px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
          </svg>
          Import from LinkedIn
        </button>
      </div>

      <ProfileForm profile={profile} onSave={handleSave} />

      {showLinkedIn && (
        <LinkedInImport
          onImport={handleLinkedInImport}
          onClose={() => setShowLinkedIn(false)}
        />
      )}
    </div>
  );
}
