import { useState } from 'react';
import { ProfilePage } from './pages/ProfilePage';
import { QADatabasePage } from './pages/QADatabasePage';
import { SettingsPage } from './pages/SettingsPage';

type Tab = 'profile' | 'qa' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'qa', label: 'Q&A Database' },
  { id: 'settings', label: 'Settings' },
];

export function Options() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">FillMyApp</h1>
          <nav className="mt-4 flex gap-4" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  activeTab === tab.id
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">
        {activeTab === 'profile' && <ProfilePage />}
        {activeTab === 'qa' && <QADatabasePage />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
}
