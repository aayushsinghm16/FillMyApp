import { describe, it, expect } from 'vitest';
import { buildQAPrompt } from '@shared/utils/promptBuilder';
import { createEmptyProfile, type UserProfile } from '@shared/types/profile';
import type { CommonQuestion } from '@shared/types/qa';

const testProfile: UserProfile = {
  ...createEmptyProfile(),
  id: 'test',
  personal: {
    ...createEmptyProfile().personal,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    headline: 'Senior Software Engineer',
  },
  skills: [
    { id: '1', name: 'TypeScript', years: 5, level: 'expert', category: 'programming_language' },
    { id: '2', name: 'React', years: 4, level: 'advanced', category: 'framework' },
  ],
  summary: 'Experienced software engineer with 8 years of experience.',
};

const testQuestions: CommonQuestion[] = [
  {
    id: 'behav_why_role',
    question: 'Why are you interested in this role?',
    alternatePhrasings: [],
    category: 'behavioral',
    expectedFieldType: 'textarea',
    requiresAI: true,
  },
  {
    id: 'behav_strengths',
    question: 'What are your greatest strengths?',
    alternatePhrasings: [],
    category: 'behavioral',
    expectedFieldType: 'textarea',
    requiresAI: true,
  },
];

describe('buildQAPrompt', () => {
  it('includes the system message with instructions', () => {
    const result = buildQAPrompt(testProfile, testQuestions);
    expect(result.system).toContain('job application');
  });

  it('includes the profile data in the user message', () => {
    const result = buildQAPrompt(testProfile, testQuestions);
    const userContent = JSON.stringify(result.userMessages);
    expect(userContent).toContain('John');
    expect(userContent).toContain('TypeScript');
  });

  it('includes all questions in the prompt', () => {
    const result = buildQAPrompt(testProfile, testQuestions);
    const userContent = JSON.stringify(result.userMessages);
    expect(userContent).toContain('Why are you interested in this role?');
    expect(userContent).toContain('What are your greatest strengths?');
  });

  it('produces a structured format requesting JSON output', () => {
    const result = buildQAPrompt(testProfile, testQuestions);
    const userContent = JSON.stringify(result.userMessages);
    expect(userContent).toContain('JSON');
  });

  it('marks the profile block for caching', () => {
    const result = buildQAPrompt(testProfile, testQuestions);
    // The first user message part should have cache_control
    const firstPart = result.userMessages[0];
    expect(firstPart).toHaveProperty('cache_control');
  });
});
