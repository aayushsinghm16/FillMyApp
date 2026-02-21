import { describe, it, expect } from 'vitest';
import { hasExistingValue } from '@content/formFiller';

describe('hasExistingValue', () => {
  describe('text inputs', () => {
    it('returns false for empty text input', () => {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = '';
      expect(hasExistingValue(input)).toBe(false);
    });

    it('returns true for filled text input', () => {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = 'John';
      expect(hasExistingValue(input)).toBe(true);
    });

    it('returns false for whitespace-only text input', () => {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = '   ';
      expect(hasExistingValue(input)).toBe(false);
    });

    it('returns true for email input with value', () => {
      const input = document.createElement('input');
      input.type = 'email';
      input.value = 'test@example.com';
      expect(hasExistingValue(input)).toBe(true);
    });

    it('returns false for empty email input', () => {
      const input = document.createElement('input');
      input.type = 'email';
      input.value = '';
      expect(hasExistingValue(input)).toBe(false);
    });
  });

  describe('textarea', () => {
    it('returns false for empty textarea', () => {
      const textarea = document.createElement('textarea');
      textarea.value = '';
      expect(hasExistingValue(textarea)).toBe(false);
    });

    it('returns true for filled textarea', () => {
      const textarea = document.createElement('textarea');
      textarea.value = 'Some long answer here';
      expect(hasExistingValue(textarea)).toBe(true);
    });

    it('returns false for whitespace-only textarea', () => {
      const textarea = document.createElement('textarea');
      textarea.value = '  \n  ';
      expect(hasExistingValue(textarea)).toBe(false);
    });
  });

  describe('select', () => {
    it('returns false when first option (placeholder) is selected', () => {
      const select = document.createElement('select');
      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.text = 'Select...';
      const opt1 = document.createElement('option');
      opt1.value = 'us';
      opt1.text = 'United States';
      select.appendChild(opt0);
      select.appendChild(opt1);
      select.selectedIndex = 0;
      expect(hasExistingValue(select)).toBe(false);
    });

    it('returns true when a real option is selected', () => {
      const select = document.createElement('select');
      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.text = 'Select...';
      const opt1 = document.createElement('option');
      opt1.value = 'us';
      opt1.text = 'United States';
      select.appendChild(opt0);
      select.appendChild(opt1);
      select.selectedIndex = 1;
      expect(hasExistingValue(select)).toBe(true);
    });
  });

  describe('checkbox', () => {
    it('returns false for unchecked checkbox', () => {
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = false;
      expect(hasExistingValue(input)).toBe(false);
    });

    it('returns true for checked checkbox', () => {
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      expect(hasExistingValue(input)).toBe(true);
    });
  });

  describe('radio', () => {
    it('returns false for unchecked radio', () => {
      const input = document.createElement('input');
      input.type = 'radio';
      input.checked = false;
      expect(hasExistingValue(input)).toBe(false);
    });

    it('returns true for checked radio', () => {
      const input = document.createElement('input');
      input.type = 'radio';
      input.checked = true;
      expect(hasExistingValue(input)).toBe(true);
    });
  });

  describe('other elements', () => {
    it('returns false for a div', () => {
      const div = document.createElement('div');
      expect(hasExistingValue(div)).toBe(false);
    });
  });
});
