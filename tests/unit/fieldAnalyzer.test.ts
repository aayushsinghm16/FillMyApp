import { describe, it, expect } from 'vitest';
import { inferFieldPurpose } from '@shared/constants/fieldPatterns';
import { analyzeFieldAttributes } from '@shared/utils/fieldAnalyzer';

describe('inferFieldPurpose', () => {
  it('detects first name', () => {
    expect(inferFieldPurpose('first_name')).toBe('first_name');
    expect(inferFieldPurpose('firstName')).toBe('first_name');
    expect(inferFieldPurpose('First Name')).toBe('first_name');
    expect(inferFieldPurpose('Given name')).toBe('first_name');
  });

  it('detects last name', () => {
    expect(inferFieldPurpose('last_name')).toBe('last_name');
    expect(inferFieldPurpose('Surname')).toBe('last_name');
    expect(inferFieldPurpose('Family Name')).toBe('last_name');
  });

  it('detects email', () => {
    expect(inferFieldPurpose('email')).toBe('email');
    expect(inferFieldPurpose('Email Address')).toBe('email');
    expect(inferFieldPurpose('e-mail')).toBe('email');
  });

  it('detects phone', () => {
    expect(inferFieldPurpose('phone')).toBe('phone');
    expect(inferFieldPurpose('Mobile Number')).toBe('phone');
    expect(inferFieldPurpose('Cell Phone')).toBe('phone');
  });

  it('detects linkedin', () => {
    expect(inferFieldPurpose('LinkedIn URL')).toBe('linkedin');
    expect(inferFieldPurpose('linkedin_profile')).toBe('linkedin');
  });

  it('detects github', () => {
    expect(inferFieldPurpose('GitHub')).toBe('github');
    expect(inferFieldPurpose('github_url')).toBe('github');
  });

  it('detects work authorization', () => {
    expect(inferFieldPurpose('Are you authorized to work')).toBe('work_authorization');
    expect(inferFieldPurpose('legally authorized')).toBe('work_authorization');
  });

  it('detects visa sponsorship', () => {
    expect(inferFieldPurpose('Do you require visa sponsorship')).toBe('visa_sponsorship');
    expect(inferFieldPurpose('sponsorship needed')).toBe('visa_sponsorship');
  });

  it('detects salary', () => {
    expect(inferFieldPurpose('salary expectation')).toBe('salary');
    expect(inferFieldPurpose('Expected Compensation')).toBe('salary');
  });

  it('detects gender', () => {
    expect(inferFieldPurpose('Gender')).toBe('gender');
  });

  it('detects veteran status', () => {
    expect(inferFieldPurpose('Veteran Status')).toBe('veteran');
  });

  it('returns undefined for unknown fields', () => {
    expect(inferFieldPurpose('random_field_xyz')).toBeUndefined();
    expect(inferFieldPurpose('')).toBeUndefined();
  });
});

describe('analyzeFieldAttributes', () => {
  it('checks name attribute first', () => {
    const result = analyzeFieldAttributes({
      name: 'first_name',
      id: '',
      placeholder: '',
      label: '',
      ariaLabel: '',
    });
    expect(result).toBe('first_name');
  });

  it('falls back to id', () => {
    const result = analyzeFieldAttributes({
      name: '',
      id: 'applicant_email',
      placeholder: '',
      label: '',
      ariaLabel: '',
    });
    expect(result).toBe('email');
  });

  it('falls back to placeholder', () => {
    const result = analyzeFieldAttributes({
      name: '',
      id: '',
      placeholder: 'Enter your phone number',
      label: '',
      ariaLabel: '',
    });
    expect(result).toBe('phone');
  });

  it('falls back to label', () => {
    const result = analyzeFieldAttributes({
      name: '',
      id: '',
      placeholder: '',
      label: 'LinkedIn Profile URL',
      ariaLabel: '',
    });
    expect(result).toBe('linkedin');
  });

  it('falls back to aria-label', () => {
    const result = analyzeFieldAttributes({
      name: '',
      id: '',
      placeholder: '',
      label: '',
      ariaLabel: 'GitHub Profile',
    });
    expect(result).toBe('github');
  });

  it('returns undefined when nothing matches', () => {
    const result = analyzeFieldAttributes({
      name: 'foo',
      id: 'bar',
      placeholder: 'baz',
      label: 'qux',
      ariaLabel: '',
    });
    expect(result).toBeUndefined();
  });
});
