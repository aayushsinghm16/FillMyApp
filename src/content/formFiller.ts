import type { DetectedField, FillResult, PageFillSummary } from '@shared/types/form';
import type { QAEntry } from '@shared/types/qa';
import type { UserProfile } from '@shared/types/profile';
import { detectFormFields } from './formDetector';
import { matchFieldToQA } from './fieldMatcher';
import { matchOption } from './optionMatcher';

export function fillPage(
  qaEntries: QAEntry[],
  _profile: UserProfile,
  options?: { skipFilled?: boolean },
): PageFillSummary {
  const skipFilled = options?.skipFilled ?? false;
  const fields = detectFormFields();
  const results: FillResult[] = [];

  for (const field of fields) {
    // Skip fields that already have values (for auto-fill mode)
    if (skipFilled && hasExistingValue(field.element)) {
      results.push({ field, filled: false });
      continue;
    }

    const qa = matchFieldToQA(field, qaEntries);
    if (!qa) {
      results.push({ field, filled: false });
      continue;
    }

    try {
      const filled = fillField(field, qa.answer);
      results.push({
        field,
        filled,
        value: filled ? qa.answer : undefined,
        matchedQuestion: qa.question,
      });
    } catch (error) {
      results.push({
        field,
        filled: false,
        matchedQuestion: qa.question,
        error: error instanceof Error ? error.message : 'Fill error',
      });
    }
  }

  return {
    totalFields: fields.length,
    filledFields: results.filter((r) => r.filled).length,
    skippedFields: results.filter((r) => !r.filled && !r.error).length,
    failedFields: results.filter((r) => r.error).length,
    results,
  };
}

function fillField(field: DetectedField, answer: string): boolean {
  const el = field.element;

  if (field.tagName === 'select') {
    return fillSelect(el as HTMLSelectElement, answer);
  }

  if (field.type === 'checkbox') {
    return fillCheckbox(el as HTMLInputElement, answer);
  }

  if (field.type === 'radio') {
    return fillRadio(el as HTMLInputElement, answer);
  }

  // Text-like inputs: text, email, tel, url, number, textarea
  return fillTextInput(el as HTMLInputElement | HTMLTextAreaElement, answer);
}

function fillTextInput(el: HTMLInputElement | HTMLTextAreaElement, value: string): boolean {
  // Use native setter to work with React/Angular/Vue
  const nativeInputValueSetter =
    Object.getOwnPropertyDescriptor(
      el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      'value',
    )?.set;

  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(el, value);
  } else {
    el.value = value;
  }

  // Fire events that frameworks listen to
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  el.dispatchEvent(new Event('blur', { bubbles: true }));

  return true;
}

function fillSelect(el: HTMLSelectElement, answer: string): boolean {
  const options = Array.from(el.options).map((opt) => opt.text.trim());
  const matched = matchOption(answer, options);

  if (!matched) return false;

  const optionEl = Array.from(el.options).find(
    (opt) => opt.text.trim() === matched,
  );

  if (!optionEl) return false;

  el.value = optionEl.value;
  el.dispatchEvent(new Event('change', { bubbles: true }));

  return true;
}

function fillCheckbox(el: HTMLInputElement, answer: string): boolean {
  const shouldCheck = isAffirmative(answer);
  if (el.checked !== shouldCheck) {
    el.checked = shouldCheck;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return true;
}

function fillRadio(el: HTMLInputElement, answer: string): boolean {
  const name = el.name;
  if (!name) return false;

  const radios = document.querySelectorAll<HTMLInputElement>(
    `input[type="radio"][name="${name}"]`,
  );

  const options = Array.from(radios).map((r) => {
    const label = findRadioLabel(r);
    return { element: r, label };
  });

  const labels = options.map((o) => o.label).filter(Boolean);
  const matched = matchOption(answer, labels);

  if (!matched) return false;

  const target = options.find((o) => o.label === matched);
  if (!target) return false;

  target.element.checked = true;
  target.element.dispatchEvent(new Event('change', { bubbles: true }));

  return true;
}

function findRadioLabel(el: HTMLInputElement): string {
  // Check for associated label
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label) return label.textContent?.trim() || '';
  }
  // Check parent label
  const parentLabel = el.closest('label');
  if (parentLabel) {
    const clone = parentLabel.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('input').forEach((child) => child.remove());
    return clone.textContent?.trim() || '';
  }
  // Use value attribute as fallback
  return el.value || '';
}

function isAffirmative(answer: string): boolean {
  const lower = answer.toLowerCase().trim();
  return ['yes', 'true', 'y', '1', 'i do', 'i am', 'i have', 'i will'].some(
    (v) => lower === v || lower.startsWith(v),
  );
}

export function hasExistingValue(el: HTMLElement): boolean {
  if (el instanceof HTMLSelectElement) {
    return el.selectedIndex > 0;
  }
  if (el instanceof HTMLInputElement) {
    if (el.type === 'checkbox' || el.type === 'radio') {
      return el.checked;
    }
    return el.value.trim() !== '';
  }
  if (el instanceof HTMLTextAreaElement) {
    return el.value.trim() !== '';
  }
  return false;
}
