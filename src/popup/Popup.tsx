import { useEffect, useState } from 'react';
import { profileStorage } from '@shared/storage/profileStorage';
import { qaStorage } from '@shared/storage/qaStorage';
import type { UserProfile } from '@shared/types/profile';

type FillStatus = 'idle' | 'filling' | 'done' | 'error';

interface FillSummary {
  totalFields: number;
  filledFields: number;
}

export function Popup() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [fillStatus, setFillStatus] = useState<FillStatus>('idle');
  const [fillSummary, setFillSummary] = useState<FillSummary | null>(null);
  const [error, setError] = useState('');
  const [qaCount, setQaCount] = useState(0);

  useEffect(() => {
    Promise.all([profileStorage.get(), qaStorage.get()]).then(([p, qa]) => {
      setProfile(p.id ? p : null);
      setQaCount(qa.filter((e) => e.answer).length);
      setLoading(false);
    });
  }, []);

  const handleFill = async () => {
    setFillStatus('filling');
    setError('');
    try {
      const response = await chrome.runtime.sendMessage({ type: 'FILL_PAGE' });
      if (response?.success) {
        setFillSummary({
          totalFields: response.data.totalFields,
          filledFields: response.data.filledFields,
        });
        setFillStatus('done');
      } else {
        const errMsg = response?.error || 'Fill failed';
        // Provide a friendlier error when content script isn't available
        if (errMsg.includes('Receiving end does not exist') || errMsg.includes('Could not establish connection')) {
          setError('Content script not loaded on this page. Navigate to a supported job application (Greenhouse, Lever, Ashby, Workable) and try again.');
        } else {
          setError(errMsg);
        }
        setFillStatus('error');
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to fill page';
      if (errMsg.includes('Receiving end does not exist') || errMsg.includes('Could not establish connection')) {
        setError('Content script not loaded on this page. Navigate to a supported job application and try again.');
      } else {
        setError(errMsg);
      }
      setFillStatus('error');
    }
  };

  const openOptions = () => {
    chrome.runtime.openOptionsPage?.() ||
      chrome.tabs.create({ url: chrome.runtime.getURL('options/index.html') });
  };

  if (loading) {
    return (
      <div className="w-80 p-4">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-80 p-4">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-bold text-gray-900">FillMyApp</h1>
        <button
          onClick={openOptions}
          className="text-sm text-indigo-600 hover:text-indigo-700"
        >
          Settings
        </button>
      </div>

      {!profile ? (
        <div>
          <p className="text-sm text-gray-600 mb-3">
            Set up your profile to start auto-filling job applications.
          </p>
          <button
            onClick={openOptions}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Set Up Profile
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-600 mb-1">
            {profile.personal.firstName} {profile.personal.lastName}
            {profile.personal.headline && (
              <span className="block text-xs text-gray-400">{profile.personal.headline}</span>
            )}
          </p>
          <p className="text-xs text-gray-400 mb-3">
            {qaCount} answer{qaCount !== 1 ? 's' : ''} ready
          </p>

          <button
            onClick={handleFill}
            disabled={fillStatus === 'filling'}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {fillStatus === 'filling' ? 'Filling...' : 'Fill This Page'}
          </button>

          {fillStatus === 'done' && fillSummary && (
            <p className="mt-2 text-sm text-green-600">
              Filled {fillSummary.filledFields} of {fillSummary.totalFields} fields
            </p>
          )}

          {fillStatus === 'error' && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
