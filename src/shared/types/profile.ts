export interface UserProfile {
  id: string;
  lastUpdated: number;
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Skill[];
  summary: string;
  customFields: Record<string, string>;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  headline: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  achievements: string[];
}

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type SkillCategory =
  | 'programming_language'
  | 'framework'
  | 'database'
  | 'devops'
  | 'tool'
  | 'soft_skill'
  | 'domain'
  | 'other';

export interface Skill {
  id: string;
  name: string;
  years: number;
  level: SkillLevel;
  category: SkillCategory;
}

export function createEmptyProfile(): UserProfile {
  return {
    id: '',
    lastUpdated: 0,
    personal: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      headline: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    education: [],
    experience: [],
    skills: [],
    summary: '',
    customFields: {},
  };
}
