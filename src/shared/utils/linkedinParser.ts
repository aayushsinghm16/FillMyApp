import type {
  UserProfile,
  PersonalInfo,
  Education,
  Experience,
  Skill,
} from '../types/profile';

/**
 * Build messages for the Anthropic API to extract structured profile data
 * from raw LinkedIn profile text.
 */
export function buildLinkedInParsePrompt(rawText: string): {
  system: string;
  userMessage: string;
} {
  const system = `You are a structured data extraction assistant. Given raw LinkedIn profile text (copy-pasted from a browser), extract as much structured information as possible and return valid JSON matching the exact schema below. Only populate fields you can confidently extract. Use empty strings for unknown text fields, empty arrays for unknown lists, and 0 for unknown numbers. Do NOT invent data.`;

  const userMessage = `Extract structured data from this LinkedIn profile text and return ONLY valid JSON (no markdown, no explanation) matching this schema:

{
  "personal": {
    "firstName": "",
    "lastName": "",
    "email": "",
    "phone": "",
    "city": "",
    "state": "",
    "zipCode": "",
    "country": "",
    "headline": "",
    "linkedin": "",
    "github": "",
    "portfolio": ""
  },
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "startDate": "",
      "endDate": "",
      "gpa": ""
    }
  ],
  "experience": [
    {
      "company": "",
      "title": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "description": "",
      "achievements": []
    }
  ],
  "skills": [
    {
      "name": "",
      "years": 0,
      "level": "intermediate",
      "category": "other"
    }
  ],
  "summary": ""
}

Notes:
- For dates, use formats like "Jan 2023" or "2023"
- For skill level, use: "beginner" | "intermediate" | "advanced" | "expert"
- For skill category, use: "programming_language" | "framework" | "database" | "devops" | "tool" | "soft_skill" | "domain" | "other"
- Omit entries you cannot extract (empty arrays are fine)

LinkedIn profile text:
---
${rawText}
---`;

  return { system, userMessage };
}

/**
 * Smart merge: imported profile fills empty fields in existing profile.
 * Scalar personal fields: only overwrite if existing is empty.
 * Summary: only fill if existing is empty.
 * Education: append entries not already present (match by institution + degree).
 * Experience: append entries not already present (match by company + title).
 * Skills: append skills with names not already present (case-insensitive).
 */
export function mergeProfiles(
  existing: UserProfile,
  imported: Partial<ParsedLinkedInData>,
): UserProfile {
  const merged = structuredClone(existing);

  // Merge personal fields (only fill empty)
  if (imported.personal) {
    const keys = Object.keys(imported.personal) as (keyof PersonalInfo)[];
    for (const key of keys) {
      const importedValue = imported.personal[key];
      if (importedValue && !merged.personal[key]) {
        merged.personal[key] = importedValue;
      }
    }
  }

  // Merge summary (only fill if empty)
  if (imported.summary && !merged.summary) {
    merged.summary = imported.summary;
  }

  // Merge education (append new entries)
  if (imported.education?.length) {
    for (const importedEdu of imported.education) {
      const exists = merged.education.some(
        (e) =>
          e.institution.toLowerCase() === importedEdu.institution.toLowerCase() &&
          e.degree.toLowerCase() === importedEdu.degree.toLowerCase(),
      );
      if (!exists) {
        merged.education.push({
          id: crypto.randomUUID(),
          institution: importedEdu.institution || '',
          degree: importedEdu.degree || '',
          field: importedEdu.field || '',
          startDate: importedEdu.startDate || '',
          endDate: importedEdu.endDate || '',
          gpa: importedEdu.gpa || '',
        });
      }
    }
  }

  // Merge experience (append new entries)
  if (imported.experience?.length) {
    for (const importedExp of imported.experience) {
      const exists = merged.experience.some(
        (e) =>
          e.company.toLowerCase() === importedExp.company.toLowerCase() &&
          e.title.toLowerCase() === importedExp.title.toLowerCase(),
      );
      if (!exists) {
        merged.experience.push({
          id: crypto.randomUUID(),
          company: importedExp.company || '',
          title: importedExp.title || '',
          location: importedExp.location || '',
          startDate: importedExp.startDate || '',
          endDate: importedExp.endDate || '',
          description: importedExp.description || '',
          achievements: importedExp.achievements || [],
        });
      }
    }
  }

  // Merge skills (append new names, case-insensitive dedup)
  if (imported.skills?.length) {
    const existingNames = new Set(
      merged.skills.map((s) => s.name.toLowerCase()),
    );
    for (const importedSkill of imported.skills) {
      if (importedSkill.name && !existingNames.has(importedSkill.name.toLowerCase())) {
        existingNames.add(importedSkill.name.toLowerCase());
        merged.skills.push({
          id: crypto.randomUUID(),
          name: importedSkill.name,
          years: importedSkill.years || 0,
          level: importedSkill.level || 'intermediate',
          category: importedSkill.category || 'other',
        });
      }
    }
  }

  return merged;
}

/** Shape returned by the AI (without id fields — those get generated during merge) */
export interface ParsedLinkedInData {
  personal: Partial<PersonalInfo>;
  education: Omit<Education, 'id'>[];
  experience: Omit<Experience, 'id'>[];
  skills: Omit<Skill, 'id'>[];
  summary: string;
}
