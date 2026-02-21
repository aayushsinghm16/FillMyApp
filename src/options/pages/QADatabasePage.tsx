import { useEffect, useState } from 'react';
import { qaStorage } from '@shared/storage/qaStorage';
import type { QAEntry } from '@shared/types/qa';
import { QUESTION_CATEGORIES } from '@shared/constants/commonQuestions';

export function QADatabasePage() {
  const [entries, setEntries] = useState<QAEntry[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState('');

  useEffect(() => {
    qaStorage.get().then(setEntries);
  }, []);

  const filtered = entries.filter((entry) => {
    const matchesSearch =
      !search ||
      entry.question.toLowerCase().includes(search.toLowerCase()) ||
      entry.answer.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      filterCategory === 'all' ||
      entry.questionId.startsWith(filterCategory);
    return matchesSearch && matchesCategory;
  });

  const handleEditAnswer = async (id: string, newAnswer: string) => {
    const updated = entries.map((e) =>
      e.id === id ? { ...e, answer: newAnswer, isUserEdited: true } : e,
    );
    setEntries(updated);
    await qaStorage.set(updated);
  };

  const handleGenerateAI = async () => {
    setGenerating(true);
    setGenStatus('Generating AI answers...');
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GENERATE_QA' });
      if (response?.success) {
        const data = response.data as { generated: number; message?: string };
        setGenStatus(
          data.message || `Generated ${data.generated} AI answer${data.generated !== 1 ? 's' : ''}!`,
        );
        // Reload entries
        const updated = await qaStorage.get();
        setEntries(updated);
      } else {
        setGenStatus(response?.error || 'Generation failed');
      }
    } catch (err) {
      setGenStatus(err instanceof Error ? err.message : 'Failed to generate');
    } finally {
      setGenerating(false);
      setTimeout(() => setGenStatus(''), 5000);
    }
  };

  const unansweredAI = entries.filter(
    (e) => e.source !== 'direct' && !e.answer && !e.isUserEdited,
  ).length;

  if (entries.length === 0) {
    return (
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Q&A Database</h2>
        <p className="text-gray-500">
          No Q&A entries yet. Fill out your profile and save it to auto-generate entries.
        </p>
      </div>
    );
  }

  return (
    <div>
      {genStatus && (
        <div
          className={`mb-4 rounded-md px-4 py-3 text-sm ${
            genStatus.includes('fail') || genStatus.includes('error') || genStatus.includes('No API')
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-green-50 border border-green-200 text-green-700'
          }`}
        >
          {genStatus}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Search questions or answers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        >
          <option value="all">All Categories</option>
          {QUESTION_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
        <button
          onClick={handleGenerateAI}
          disabled={generating}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {generating ? 'Generating...' : 'Generate AI Answers'}
        </button>
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {filtered.length} of {entries.length} entries shown
        </p>
        {unansweredAI > 0 && (
          <p className="text-sm text-amber-600">
            {unansweredAI} question{unansweredAI !== 1 ? 's' : ''} need AI generation
          </p>
        )}
      </div>

      <div className="space-y-3">
        {filtered.map((entry) => (
          <QAEntryCard
            key={entry.id}
            entry={entry}
            onEditAnswer={(newAnswer) => handleEditAnswer(entry.id, newAnswer)}
          />
        ))}
      </div>
    </div>
  );
}

function QAEntryCard({
  entry,
  onEditAnswer,
}: {
  entry: QAEntry;
  onEditAnswer: (answer: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.answer);

  const handleSave = () => {
    onEditAnswer(draft);
    setEditing(false);
  };

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">{entry.question}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {entry.source}
            </span>
            {entry.isUserEdited && (
              <span className="inline-flex items-center rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                edited
              </span>
            )}
            {!entry.answer && (
              <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                no answer
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="ml-2 text-sm text-indigo-600 hover:text-indigo-700"
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>
      {editing ? (
        <div className="mt-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={handleSave}
            className="mt-2 rounded bg-indigo-600 px-3 py-1 text-sm text-white hover:bg-indigo-700"
          >
            Save
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">
          {entry.answer || <span className="italic text-gray-400">No answer yet</span>}
        </p>
      )}
    </div>
  );
}
