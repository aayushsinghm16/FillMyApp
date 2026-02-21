import type { DetectedField } from '@shared/types/form';
import { analyzeFieldAttributes } from '@shared/utils/fieldAnalyzer';

export function detectFormFields(): DetectedField[] {
  const elements = document.querySelectorAll<HTMLElement>(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="image"]), select, textarea',
  );

  const fields: DetectedField[] = [];

  for (const el of elements) {
    // Skip invisible elements
    if (!isVisible(el)) continue;

    const field = extractFieldData(el);
    field.inferredPurpose = analyzeFieldAttributes({
      name: field.name,
      id: field.id,
      placeholder: field.placeholder,
      label: field.label,
      ariaLabel: field.ariaLabel,
    });

    fields.push(field);
  }

  return fields;
}

function extractFieldData(el: HTMLElement): DetectedField {
  const tagName = el.tagName.toLowerCase();
  const input = el as HTMLInputElement;

  return {
    element: el,
    tagName,
    type: input.type || tagName,
    name: input.name || '',
    id: el.id || '',
    placeholder: input.placeholder || '',
    label: findLabel(el),
    ariaLabel: el.getAttribute('aria-label') || '',
    options: tagName === 'select' ? getSelectOptions(el as HTMLSelectElement) : undefined,
  };
}

function findLabel(el: HTMLElement): string {
  // Check for label with `for` attribute
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label) return label.textContent?.trim() || '';
  }

  // Check for parent label
  const parentLabel = el.closest('label');
  if (parentLabel) {
    // Get text content excluding child input elements
    const clone = parentLabel.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('input, select, textarea').forEach((child) => child.remove());
    return clone.textContent?.trim() || '';
  }

  // Check for preceding sibling or nearby label-like element
  const prev = el.previousElementSibling;
  if (prev && (prev.tagName === 'LABEL' || prev.tagName === 'SPAN' || prev.tagName === 'DIV')) {
    return prev.textContent?.trim() || '';
  }

  return '';
}

function getSelectOptions(select: HTMLSelectElement): string[] {
  return Array.from(select.options)
    .map((opt) => opt.text.trim())
    .filter((text) => text && text !== '-- Select --' && text !== 'Select...' && text !== 'Choose...');
}

function isVisible(el: HTMLElement): boolean {
  if (el.offsetParent === null && el.style.position !== 'fixed') return false;
  const style = window.getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
}
