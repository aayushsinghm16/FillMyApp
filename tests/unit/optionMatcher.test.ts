import { describe, it, expect } from 'vitest';
import { matchOption } from '@content/optionMatcher';

describe('optionMatcher', () => {
  describe('Layer 1: Exact match', () => {
    it('matches exact text', () => {
      expect(matchOption('React', ['Angular', 'React', 'Vue'])).toBe('React');
    });
  });

  describe('Layer 2: Case-insensitive', () => {
    it('matches case-insensitively', () => {
      expect(matchOption('react', ['Angular', 'React', 'Vue'])).toBe('React');
      expect(matchOption('PYTHON', ['Python', 'Java', 'Go'])).toBe('Python');
    });
  });

  describe('Layer 3: Contains/substring', () => {
    it('matches when answer is contained in option', () => {
      expect(matchOption('React', ['React.js (Frontend)', 'Angular 2+', 'Vue.js'])).toBe('React.js (Frontend)');
    });

    it('matches when option is contained in answer', () => {
      expect(matchOption('Yes, I am authorized to work', ['Yes', 'No'])).toBe('Yes');
    });
  });

  describe('Layer 4: Alias lookup', () => {
    it('matches tech aliases: React → React.js', () => {
      expect(matchOption('React', ['React.js', 'Angular', 'Vue.js'])).toBe('React.js');
    });

    it('matches boolean aliases: Yes → I am authorized', () => {
      expect(matchOption('Yes', ['I am authorized to work in the U.S.', 'I am not authorized'])).toBe('I am authorized to work in the U.S.');
    });

    it('matches experience level aliases: advanced → Proficient', () => {
      expect(matchOption('advanced', ['Beginner', 'Proficient', 'Expert'])).toBe('Proficient');
    });

    it('matches degree aliases: bachelor → B.S.', () => {
      expect(matchOption("Bachelor's", ['High School', 'B.S.', 'M.S.', 'Ph.D.'])).toBe('B.S.');
    });
  });

  describe('No match', () => {
    it('returns undefined when nothing matches', () => {
      expect(matchOption('Haskell', ['Java', 'Python', 'Go'])).toBeUndefined();
    });
  });
});
