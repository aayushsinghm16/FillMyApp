export interface FieldPattern {
  purpose: string;
  patterns: RegExp[];
}

export const FIELD_PATTERNS: FieldPattern[] = [
  // Personal
  { purpose: 'first_name', patterns: [/first.?name/i, /given.?name/i, /fname/i] },
  { purpose: 'last_name', patterns: [/last.?name/i, /surname/i, /family.?name/i, /lname/i] },
  { purpose: 'full_name', patterns: [/full.?name/i, /^name$/i, /your.?name/i, /candidate.?name/i] },
  { purpose: 'email', patterns: [/email/i, /e-?mail/i] },
  { purpose: 'phone', patterns: [/phone/i, /mobile/i, /cell/i, /telephone/i, /tel$/i] },

  // Location
  { purpose: 'city', patterns: [/^city$/i, /current.?city/i] },
  { purpose: 'state', patterns: [/^state$/i, /province/i, /region/i, /state.?province/i] },
  { purpose: 'zip', patterns: [/zip/i, /postal/i, /postcode/i] },
  { purpose: 'country', patterns: [/^country$/i, /country.?of.?residence/i] },
  { purpose: 'address', patterns: [/address/i, /street/i] },

  // Online Presence
  { purpose: 'linkedin', patterns: [/linkedin/i, /linked.?in/i] },
  { purpose: 'github', patterns: [/github/i, /git.?hub/i] },
  { purpose: 'portfolio', patterns: [/portfolio/i, /website/i, /personal.?site/i, /blog/i] },

  // Education
  { purpose: 'school', patterns: [/school/i, /university/i, /college/i, /institution/i] },
  { purpose: 'degree', patterns: [/degree/i, /education.?level/i, /highest.?degree/i] },
  { purpose: 'field_of_study', patterns: [/major/i, /field.?of.?study/i, /discipline/i, /concentration/i] },
  { purpose: 'gpa', patterns: [/gpa/i, /grade.?point/i] },

  // Experience
  { purpose: 'current_title', patterns: [/current.?title/i, /job.?title/i, /position/i, /role/i] },
  { purpose: 'current_company', patterns: [/current.?company/i, /employer/i, /company.?name/i, /organization/i] },
  { purpose: 'years_experience', patterns: [/years?.?(?:of)?.?experience/i, /total.?experience/i, /how.?many.?years/i] },

  // Compensation
  { purpose: 'salary', patterns: [/salary/i, /compensation/i, /pay/i, /wage/i] },

  // Availability
  { purpose: 'start_date', patterns: [/start.?date/i, /available.?date/i, /when.?can.?you.?start/i, /earliest.?start/i] },
  { purpose: 'relocation', patterns: [/reloca/i, /willing.?to.?move/i] },
  { purpose: 'remote_preference', patterns: [/remote/i, /hybrid/i, /on.?site/i, /work.?location/i, /work.?arrangement/i] },

  // Work Authorization
  { purpose: 'work_authorization', patterns: [/authorized?.?to.?work/i, /work.?auth/i, /legally.?authorized/i, /eligible.?to.?work/i, /right.?to.?work/i] },
  { purpose: 'visa_sponsorship', patterns: [/sponsor/i, /visa/i, /require.?sponsor/i] },

  // Diversity/EEO
  { purpose: 'gender', patterns: [/gender/i, /sex$/i] },
  { purpose: 'ethnicity', patterns: [/race/i, /ethni/i] },
  { purpose: 'veteran', patterns: [/veteran/i, /military/i] },
  { purpose: 'disability', patterns: [/disab/i, /ada/i, /accommodation/i] },
  { purpose: 'pronouns', patterns: [/pronoun/i] },

  // Other
  { purpose: 'cover_letter', patterns: [/cover.?letter/i] },
  { purpose: 'how_heard', patterns: [/how.?did.?you.?(?:hear|find|learn)/i, /referral.?source/i, /source/i] },
  { purpose: 'referral', patterns: [/referr/i, /who.?referred/i] },
  { purpose: 'additional_info', patterns: [/additional/i, /anything.?else/i, /comments/i] },
  { purpose: 'resume', patterns: [/resume/i, /cv$/i, /curriculum/i] },
  { purpose: 'background_check', patterns: [/background.?check/i] },
  { purpose: 'drug_test', patterns: [/drug.?test/i, /drug.?screen/i] },
];

export function inferFieldPurpose(text: string): string | undefined {
  const normalized = text.trim();
  if (!normalized) return undefined;

  for (const { purpose, patterns } of FIELD_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(normalized)) {
        return purpose;
      }
    }
  }
  return undefined;
}
