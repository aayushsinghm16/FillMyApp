import { describe, it, expect } from 'vitest';
import { mergeProfiles, buildLinkedInParsePrompt, type ParsedLinkedInData } from '@shared/utils/linkedinParser';
import { createEmptyProfile, type UserProfile } from '@shared/types/profile';
import { v4 as uuid } from 'uuid';

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    ...createEmptyProfile(),
    id: uuid(),
    ...overrides,
  };
}

describe('linkedinParser', () => {
  describe('buildLinkedInParsePrompt', () => {
    it('returns system and userMessage strings', () => {
      const result = buildLinkedInParsePrompt('Some LinkedIn text here that is long enough');
      expect(result.system).toBeTruthy();
      expect(result.userMessage).toContain('LinkedIn profile text');
      expect(result.userMessage).toContain('Some LinkedIn text here');
    });

    it('includes JSON schema in user message', () => {
      const result = buildLinkedInParsePrompt('Profile text content goes here');
      expect(result.userMessage).toContain('"firstName"');
      expect(result.userMessage).toContain('"education"');
      expect(result.userMessage).toContain('"experience"');
      expect(result.userMessage).toContain('"skills"');
    });
  });

  describe('mergeProfiles', () => {
    describe('personal fields', () => {
      it('fills empty personal fields from imported data', () => {
        const existing = makeProfile();
        const imported: ParsedLinkedInData = {
          personal: { firstName: 'Jane', lastName: 'Doe', city: 'Seattle' },
          education: [],
          experience: [],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.personal.firstName).toBe('Jane');
        expect(result.personal.lastName).toBe('Doe');
        expect(result.personal.city).toBe('Seattle');
      });

      it('does NOT overwrite existing personal fields', () => {
        const existing = makeProfile({
          personal: {
            ...createEmptyProfile().personal,
            firstName: 'John',
            lastName: 'Smith',
            email: 'john@test.com',
          },
        });
        const imported: ParsedLinkedInData = {
          personal: { firstName: 'Jane', lastName: 'Doe', email: 'jane@test.com', city: 'Boston' },
          education: [],
          experience: [],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.personal.firstName).toBe('John'); // kept
        expect(result.personal.lastName).toBe('Smith'); // kept
        expect(result.personal.email).toBe('john@test.com'); // kept
        expect(result.personal.city).toBe('Boston'); // filled (was empty)
      });
    });

    describe('summary', () => {
      it('fills empty summary', () => {
        const existing = makeProfile();
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [],
          skills: [],
          summary: 'Experienced engineer with 10 years...',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.summary).toBe('Experienced engineer with 10 years...');
      });

      it('does NOT overwrite existing summary', () => {
        const existing = makeProfile({ summary: 'Already have a summary' });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [],
          skills: [],
          summary: 'New imported summary',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.summary).toBe('Already have a summary');
      });
    });

    describe('education', () => {
      it('appends new education entries', () => {
        const existing = makeProfile({
          education: [
            { id: '1', institution: 'MIT', degree: 'BS', field: 'CS', startDate: '', endDate: '', gpa: '' },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [
            { institution: 'Stanford', degree: 'MS', field: 'AI', startDate: '2020', endDate: '2022', gpa: '3.9' },
          ],
          experience: [],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.education).toHaveLength(2);
        expect(result.education[1].institution).toBe('Stanford');
        expect(result.education[1].degree).toBe('MS');
        expect(result.education[1].id).toBeTruthy(); // generated id
      });

      it('does NOT duplicate education matching institution + degree', () => {
        const existing = makeProfile({
          education: [
            { id: '1', institution: 'MIT', degree: 'BS', field: 'CS', startDate: '', endDate: '', gpa: '' },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [
            { institution: 'MIT', degree: 'BS', field: 'Computer Science', startDate: '2015', endDate: '2019', gpa: '3.8' },
          ],
          experience: [],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.education).toHaveLength(1); // not duplicated
      });

      it('dedup is case-insensitive', () => {
        const existing = makeProfile({
          education: [
            { id: '1', institution: 'mit', degree: 'bs', field: 'CS', startDate: '', endDate: '', gpa: '' },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [
            { institution: 'MIT', degree: 'BS', field: 'CS', startDate: '', endDate: '', gpa: '' },
          ],
          experience: [],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.education).toHaveLength(1);
      });
    });

    describe('experience', () => {
      it('appends new experience entries', () => {
        const existing = makeProfile({
          experience: [
            { id: '1', company: 'Google', title: 'SWE', location: '', startDate: '', endDate: '', description: '', achievements: [] },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [
            { company: 'Meta', title: 'Senior SWE', location: 'NYC', startDate: '2022', endDate: '', description: 'Building infra', achievements: ['Scaled system'] },
          ],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.experience).toHaveLength(2);
        expect(result.experience[1].company).toBe('Meta');
        expect(result.experience[1].achievements).toEqual(['Scaled system']);
      });

      it('does NOT duplicate experience matching company + title', () => {
        const existing = makeProfile({
          experience: [
            { id: '1', company: 'Google', title: 'SWE', location: '', startDate: '', endDate: '', description: '', achievements: [] },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [
            { company: 'Google', title: 'SWE', location: 'Mountain View', startDate: '2020', endDate: '2022', description: 'Built features', achievements: [] },
          ],
          skills: [],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.experience).toHaveLength(1);
      });
    });

    describe('skills', () => {
      it('appends new skills', () => {
        const existing = makeProfile({
          skills: [
            { id: '1', name: 'TypeScript', years: 3, level: 'advanced', category: 'programming_language' },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [],
          skills: [
            { name: 'React', years: 4, level: 'expert', category: 'framework' },
            { name: 'Python', years: 2, level: 'intermediate', category: 'programming_language' },
          ],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.skills).toHaveLength(3);
        expect(result.skills.map((s) => s.name)).toEqual(['TypeScript', 'React', 'Python']);
      });

      it('does NOT duplicate skills by name (case-insensitive)', () => {
        const existing = makeProfile({
          skills: [
            { id: '1', name: 'TypeScript', years: 3, level: 'advanced', category: 'programming_language' },
            { id: '2', name: 'React', years: 2, level: 'intermediate', category: 'framework' },
          ],
        });
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [],
          skills: [
            { name: 'typescript', years: 5, level: 'expert', category: 'programming_language' },
            { name: 'REACT', years: 4, level: 'expert', category: 'framework' },
            { name: 'Python', years: 1, level: 'beginner', category: 'programming_language' },
          ],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.skills).toHaveLength(3); // only Python added
        expect(result.skills[2].name).toBe('Python');
      });

      it('skips skills with empty names', () => {
        const existing = makeProfile();
        const imported: ParsedLinkedInData = {
          personal: {},
          education: [],
          experience: [],
          skills: [
            { name: '', years: 0, level: 'beginner', category: 'other' },
            { name: 'JavaScript', years: 3, level: 'advanced', category: 'programming_language' },
          ],
          summary: '',
        };

        const result = mergeProfiles(existing, imported);
        expect(result.skills).toHaveLength(1);
        expect(result.skills[0].name).toBe('JavaScript');
      });
    });

    describe('does not mutate original', () => {
      it('returns a new object without modifying existing', () => {
        const existing = makeProfile({
          personal: { ...createEmptyProfile().personal, firstName: 'John' },
        });
        const imported: ParsedLinkedInData = {
          personal: { lastName: 'Doe' },
          education: [],
          experience: [],
          skills: [],
          summary: 'New summary',
        };

        const result = mergeProfiles(existing, imported);
        expect(result).not.toBe(existing);
        expect(existing.personal.lastName).toBe(''); // unchanged
        expect(existing.summary).toBe(''); // unchanged
        expect(result.personal.lastName).toBe('Doe');
        expect(result.summary).toBe('New summary');
      });
    });
  });
});
