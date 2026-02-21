import '@testing-library/jest-dom/vitest';
import { chromeMock } from './chrome-mock';

// Make chrome API available globally in tests
Object.defineProperty(globalThis, 'chrome', {
  value: chromeMock,
  writable: true,
});
