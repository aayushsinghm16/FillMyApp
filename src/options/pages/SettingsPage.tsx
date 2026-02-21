import { useEffect, useRef, useState } from 'react';
import { settingsStorage } from '@shared/storage/settingsStorage';
import type { ExtensionSettings } from '@shared/types/messages';
import { DEFAULT_SETTINGS } from '@shared/types/messages';
import { exportData, importData } from '@shared/utils/exportImport';

export function SettingsPage() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [showKey, setShowKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    settingsStorage.get().then(setSettings);
  }, []);

  const handleSave = async () => {
    await settingsStorage.set(settings);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleExport = async () => {
    await exportData();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await importData(file);
    if (result.imported) {
      setImportStatus('success');
      // Reload settings after import
      settingsStorage.get().then(setSettings);
      setTimeout(() => setImportStatus('idle'), 3000);
    } else {
      setImportStatus('error');
      setImportError(result.error || 'Import failed');
      setTimeout(() => setImportStatus('idle'), 3000);
    }
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8">
      {saveStatus === 'saved' && (
        <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Settings saved!
        </div>
      )}

      {importStatus === 'success' && (
        <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Data imported successfully! Reload the page to see updated profile and Q&A.
        </div>
      )}

      {importStatus === 'error' && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {importError}
        </div>
      )}

      {/* API Key */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Anthropic API Key</h2>
        <p className="text-sm text-gray-500 mb-3">
          Required for AI-generated answers (behavioral questions, cover letters, etc.).
          The extension works without it — direct profile mappings will still fill basic fields.
        </p>
        <div className="flex gap-2">
          <input
            type={showKey ? 'text' : 'password'}
            value={settings.apiKey}
            onChange={(e) => setSettings((s) => ({ ...s, apiKey: e.target.value }))}
            placeholder="sk-ant-..."
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
      </section>

      {/* Preferences */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Preferences</h2>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.autoDetect}
            onChange={(e) => setSettings((s) => ({ ...s, autoDetect: e.target.checked }))}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-700">Auto-detect form fields on job sites</span>
        </label>
        <label className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.showFloatingPanel}
            onChange={(e) => setSettings((s) => ({ ...s, showFloatingPanel: e.target.checked }))}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-700">Show floating panel on job application pages</span>
        </label>
      </section>

      {/* Data Management */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>
        <p className="text-sm text-gray-500 mb-3">
          Export your profile, Q&A entries, and settings as a JSON backup. Import to restore data.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Export Data
          </button>
          <label className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
            Import Data
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-gray-400">
          Note: API keys are not included in exports for security.
        </p>
      </section>

      {/* About */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">About</h2>
        <p className="text-sm text-gray-500">FillMyApp v0.1.0</p>
      </section>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
