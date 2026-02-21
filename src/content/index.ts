import type { ContentMessage, MessageResponse } from '@shared/types/messages';
import type { PageFillSummary } from '@shared/types/form';
import { detectFormFields } from './formDetector';
import { fillPage } from './formFiller';
import { watchForFormChanges } from './mutationWatcher';
import { settingsStorage } from '@shared/storage/settingsStorage';
import { profileStorage } from '@shared/storage/profileStorage';
import { qaStorage } from '@shared/storage/qaStorage';

console.log('FillMyApp content script loaded');

// ── Auto-fill logic ─────────────────────────────────────────────────

let autoFillRan = false;

async function tryAutoFill(): Promise<void> {
  const fields = detectFormFields();
  if (fields.length === 0) return;

  const settings = await settingsStorage.get();
  if (!settings.autoDetect) return;

  const [profile, qaEntries] = await Promise.all([
    profileStorage.get(),
    qaStorage.get(),
  ]);

  // Need a valid profile and at least some QA answers
  if (!profile.id) return;
  const answered = qaEntries.filter((e) => e.answer);
  if (answered.length === 0) return;

  const summary = fillPage(answered, profile, { skipFilled: true });
  autoFillRan = true;
  console.log(
    `FillMyApp auto-fill: ${summary.filledFields}/${summary.totalFields} fields filled`,
  );
}

// Debounce wrapper — prevents rapid-fire on SPA DOM mutations
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function debouncedAutoFill(): void {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    tryAutoFill().catch((err) =>
      console.warn('FillMyApp auto-fill error:', err),
    );
  }, 300);
}

// ── Manual fill (popup button) ──────────────────────────────────────

chrome.runtime.onMessage.addListener(
  (message: ContentMessage, _sender, sendResponse: (response: MessageResponse) => void) => {
    switch (message.type) {
      case 'DETECT_FIELDS': {
        const fields = detectFormFields();
        sendResponse({
          success: true,
          data: {
            count: fields.length,
            purposes: fields
              .filter((f) => f.inferredPurpose)
              .map((f) => f.inferredPurpose),
          },
        });
        break;
      }
      case 'FILL_FIELDS': {
        // Manual fill from popup — fills ALL fields (no skipFilled)
        const { qaEntries, profile } = message.payload;
        const summary: PageFillSummary = fillPage(qaEntries, profile);
        sendResponse({ success: true, data: summary });
        break;
      }
      case 'GET_FILL_STATUS': {
        const fields = detectFormFields();
        sendResponse({
          success: true,
          data: { fieldCount: fields.length },
        });
        break;
      }
    }
    return false;
  },
);

// ── Initialization ──────────────────────────────────────────────────

// Watch for dynamically loaded forms → trigger auto-fill
watchForFormChanges(() => {
  debouncedAutoFill();
});

// Initial auto-fill on page load
tryAutoFill().catch((err) =>
  console.warn('FillMyApp initial auto-fill error:', err),
);
