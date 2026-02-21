import { useRef, useState } from 'react';
import type { ParsedLinkedInData } from '@shared/utils/linkedinParser';
import { extractTextFromPDF } from '@shared/utils/pdfExtractor';

type Stage = 'input' | 'extracting' | 'preview' | 'error';

interface Props {
  onImport: (data: ParsedLinkedInData) => void;
  onClose: () => void;
}

export function LinkedInImport({ onImport, onClose }: Props) {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [text, setText] = useState('');
  const [stage, setStage] = useState<Stage>('input');
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState<ParsedLinkedInData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    }
  };

  const handleExtract = async () => {
    setStage('extracting');
    setError('');

    try {
      // Get text from PDF or from text fallback
      let extractedText: string;
      if (pdfFile) {
        extractedText = await extractTextFromPDF(pdfFile);
      } else {
        extractedText = text;
      }

      if (extractedText.length < 50) {
        setError('Extracted text is too short. Make sure you uploaded a valid LinkedIn profile PDF.');
        setStage('error');
        return;
      }

      // Send to background for AI parsing
      const response = await chrome.runtime.sendMessage({
        type: 'PARSE_LINKEDIN',
        payload: { text: extractedText },
      });

      if (response?.success && response.data) {
        setParsed(response.data as ParsedLinkedInData);
        setStage('preview');
      } else {
        setError(response?.error || 'Failed to extract data');
        setStage('error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract');
      setStage('error');
    }
  };

  const handleConfirm = () => {
    if (parsed) onImport(parsed);
  };

  const canExtract = pdfFile || text.length >= 50;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Import from LinkedIn
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {stage === 'input' && (
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Go to your LinkedIn profile &rarr; <strong>More</strong> &rarr; <strong>Save to PDF</strong>, then upload the downloaded file below.
              </p>

              {/* PDF Upload Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 cursor-pointer transition-colors ${
                  pdfFile
                    ? 'border-indigo-400 bg-indigo-50'
                    : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {pdfFile ? (
                  <>
                    <svg className="h-8 w-8 text-indigo-600 mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    <p className="text-sm font-medium text-indigo-700">{pdfFile.name}</p>
                    <p className="text-xs text-indigo-500 mt-1">
                      {(pdfFile.size / 1024).toFixed(0)} KB &middot; Click to change
                    </p>
                  </>
                ) : (
                  <>
                    <svg className="h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9.75m0 0 2.25-2.25M9.75 15l2.25 2.25M6.75 3.75h-.375a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V9.375" />
                    </svg>
                    <p className="text-sm font-medium text-gray-700">Upload LinkedIn PDF</p>
                    <p className="text-xs text-gray-500 mt-1">Click to select your PDF file</p>
                  </>
                )}
              </div>

              {/* Text Fallback */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowTextFallback(!showTextFallback)}
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                >
                  <svg
                    className={`h-3 w-3 transition-transform ${showTextFallback ? 'rotate-90' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                  Or paste text manually
                </button>
                {showTextFallback && (
                  <div className="mt-2">
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Paste your LinkedIn profile text here..."
                      rows={6}
                      className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      {text.length} characters {text.length < 50 && text.length > 0 ? '(minimum 50)' : ''}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {stage === 'extracting' && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              <p className="mt-4 text-sm text-gray-600">
                Extracting profile data with AI...
              </p>
            </div>
          )}

          {stage === 'error' && (
            <div>
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Try again — upload a different PDF or paste text manually:
              </p>

              {/* PDF re-upload */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-3 rounded-lg border-2 border-dashed px-4 py-4 cursor-pointer transition-colors ${
                  pdfFile ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
                }`}
              >
                <svg className="h-6 w-6 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9.75m0 0 2.25-2.25M9.75 15l2.25 2.25M6.75 3.75h-.375a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V9.375" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {pdfFile ? pdfFile.name : 'Upload a different PDF'}
                  </p>
                  {pdfFile && (
                    <p className="text-xs text-gray-500">{(pdfFile.size / 1024).toFixed(0)} KB</p>
                  )}
                </div>
              </div>

              {/* Text fallback on error */}
              <div className="mt-3">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Or paste LinkedIn profile text here..."
                  rows={6}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {stage === 'preview' && parsed && <PreviewData data={parsed} />}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          {(stage === 'input' || stage === 'error') && (
            <button
              onClick={handleExtract}
              disabled={!canExtract}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Extract Data
            </button>
          )}

          {stage === 'preview' && (
            <button
              onClick={handleConfirm}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Import to Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PreviewData({ data }: { data: ParsedLinkedInData }) {
  const { personal, education, experience, skills, summary } = data;

  return (
    <div className="space-y-4">
      <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-4 py-2">
        Data extracted successfully! Review below, then click "Import to Profile" to merge with your existing data.
        Only empty fields will be filled — your existing data won't be overwritten.
      </p>

      {/* Personal */}
      {personal && Object.values(personal).some(Boolean) && (
        <section>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Personal Info</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {personal.firstName && <Field label="First Name" value={personal.firstName} />}
            {personal.lastName && <Field label="Last Name" value={personal.lastName} />}
            {personal.email && <Field label="Email" value={personal.email} />}
            {personal.phone && <Field label="Phone" value={personal.phone} />}
            {personal.city && <Field label="City" value={personal.city} />}
            {personal.state && <Field label="State" value={personal.state} />}
            {personal.country && <Field label="Country" value={personal.country} />}
            {personal.headline && <Field label="Headline" value={personal.headline} />}
            {personal.linkedin && <Field label="LinkedIn" value={personal.linkedin} />}
          </div>
        </section>
      )}

      {/* Summary */}
      {summary && (
        <section>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Summary</h3>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience?.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">
            Experience ({experience.length})
          </h3>
          <div className="space-y-2">
            {experience.map((exp, i) => (
              <div key={i} className="rounded border border-gray-200 px-3 py-2 text-sm">
                <p className="font-medium">{exp.title}</p>
                <p className="text-gray-600">
                  {exp.company}
                  {exp.location && ` \u00B7 ${exp.location}`}
                </p>
                {(exp.startDate || exp.endDate) && (
                  <p className="text-xs text-gray-400">
                    {exp.startDate} \u2013 {exp.endDate || 'Present'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education?.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">
            Education ({education.length})
          </h3>
          <div className="space-y-2">
            {education.map((edu, i) => (
              <div key={i} className="rounded border border-gray-200 px-3 py-2 text-sm">
                <p className="font-medium">{edu.institution}</p>
                <p className="text-gray-600">
                  {edu.degree}
                  {edu.field && `, ${edu.field}`}
                </p>
                {(edu.startDate || edu.endDate) && (
                  <p className="text-xs text-gray-400">
                    {edu.startDate} \u2013 {edu.endDate || 'Present'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills?.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">
            Skills ({skills.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-gray-500">{label}:</span>{' '}
      <span className="text-gray-900">{value}</span>
    </div>
  );
}
