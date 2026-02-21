import type { DetectedField } from '@shared/types/form';
import type { QAEntry } from '@shared/types/qa';

// Maps field purposes to question ID prefixes
const PURPOSE_TO_QUESTION_PREFIX: Record<string, string[]> = {
  first_name: ['personal_first_name'],
  last_name: ['personal_last_name'],
  full_name: ['personal_full_name'],
  email: ['contact_email'],
  phone: ['contact_phone'],
  city: ['contact_city'],
  state: ['contact_state'],
  zip: ['contact_zip'],
  country: ['contact_country'],
  address: ['contact_address'],
  linkedin: ['contact_linkedin'],
  github: ['contact_github'],
  portfolio: ['contact_portfolio'],
  school: ['edu_institution'],
  degree: ['edu_degree', 'edu_highest_level'],
  field_of_study: ['edu_field'],
  gpa: ['edu_gpa'],
  current_title: ['exp_current_title', 'personal_headline'],
  current_company: ['exp_current_company'],
  years_experience: ['exp_years'],
  salary: ['comp_salary_expectation', 'comp_salary_range'],
  start_date: ['avail_start_date'],
  relocation: ['avail_relocation'],
  remote_preference: ['avail_remote'],
  work_authorization: ['auth_authorized'],
  visa_sponsorship: ['auth_sponsorship'],
  gender: ['eeo_gender'],
  ethnicity: ['eeo_ethnicity'],
  veteran: ['eeo_veteran'],
  disability: ['eeo_disability'],
  pronouns: ['eeo_pronouns'],
  cover_letter: ['cover_letter'],
  how_heard: ['cover_how_heard'],
  referral: ['cover_referral'],
  additional_info: ['cover_additional'],
  background_check: ['legal_background_check'],
  drug_test: ['legal_drug_test'],
};

export function matchFieldToQA(
  field: DetectedField,
  qaEntries: QAEntry[],
): QAEntry | undefined {
  // Strategy 1: Match by inferred purpose → Q&A with matching question ID
  if (field.inferredPurpose) {
    const questionPrefixes = PURPOSE_TO_QUESTION_PREFIX[field.inferredPurpose];
    if (questionPrefixes) {
      for (const prefix of questionPrefixes) {
        const entry = qaEntries.find((e) => e.questionId === prefix && e.answer);
        if (entry) return entry;
      }
    }
  }

  // Strategy 2: Match by label text similarity → Q&A question text
  const labelText = field.label || field.placeholder || field.ariaLabel;
  if (labelText) {
    const normalizedLabel = labelText.toLowerCase().trim();
    const match = qaEntries.find((entry) => {
      if (!entry.answer) return false;
      const normalizedQuestion = entry.question.toLowerCase();
      // Check if label matches question or any alternate
      if (normalizedQuestion.includes(normalizedLabel) || normalizedLabel.includes(normalizedQuestion)) {
        return true;
      }
      return entry.alternateQuestions.some(
        (alt) =>
          alt.toLowerCase().includes(normalizedLabel) ||
          normalizedLabel.includes(alt.toLowerCase()),
      );
    });
    if (match) return match;
  }

  return undefined;
}
