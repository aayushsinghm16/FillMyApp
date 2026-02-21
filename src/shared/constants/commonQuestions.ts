import type { CommonQuestion, FieldType } from '../types/qa';

function q(
  id: string,
  question: string,
  category: string,
  opts: {
    alternatePhrasings?: string[];
    expectedFieldType?: FieldType;
    directProfilePath?: string;
    requiresAI?: boolean;
  } = {},
): CommonQuestion {
  return {
    id,
    question,
    category,
    alternatePhrasings: opts.alternatePhrasings ?? [],
    expectedFieldType: opts.expectedFieldType ?? 'text',
    directProfilePath: opts.directProfilePath,
    requiresAI: opts.requiresAI ?? false,
  };
}

// ─── Personal Info ───────────────────────────────────────────────
const personal: CommonQuestion[] = [
  q('personal_first_name', 'First name', 'personal', {
    alternatePhrasings: ['Given name', 'First Name *', 'Your first name'],
    directProfilePath: 'personal.firstName',
  }),
  q('personal_last_name', 'Last name', 'personal', {
    alternatePhrasings: ['Surname', 'Family name', 'Last Name *', 'Your last name'],
    directProfilePath: 'personal.lastName',
  }),
  q('personal_full_name', 'Full name', 'personal', {
    alternatePhrasings: ['Name', 'Your name', 'Full Name *', 'Legal name'],
    directProfilePath: 'personal.firstName+personal.lastName',
  }),
  q('personal_headline', 'Professional headline', 'personal', {
    alternatePhrasings: ['Title', 'Professional title', 'Current title', 'Job title'],
    directProfilePath: 'personal.headline',
  }),
  q('personal_summary', 'Professional summary', 'personal', {
    alternatePhrasings: ['About me', 'Bio', 'Summary', 'Tell us about yourself'],
    expectedFieldType: 'textarea',
    directProfilePath: 'summary',
  }),
];

// ─── Contact Info ────────────────────────────────────────────────
const contact: CommonQuestion[] = [
  q('contact_email', 'Email address', 'contact', {
    alternatePhrasings: ['Email', 'Your email', 'Email *', 'E-mail address'],
    expectedFieldType: 'email',
    directProfilePath: 'personal.email',
  }),
  q('contact_phone', 'Phone number', 'contact', {
    alternatePhrasings: ['Phone', 'Mobile number', 'Cell phone', 'Contact number', 'Telephone'],
    expectedFieldType: 'phone',
    directProfilePath: 'personal.phone',
  }),
  q('contact_city', 'City', 'contact', {
    alternatePhrasings: ['Current city', 'City *'],
    directProfilePath: 'personal.city',
  }),
  q('contact_state', 'State', 'contact', {
    alternatePhrasings: ['State/Province', 'Province', 'Region'],
    directProfilePath: 'personal.state',
  }),
  q('contact_zip', 'Zip code', 'contact', {
    alternatePhrasings: ['Postal code', 'ZIP', 'Zip/Postal code'],
    directProfilePath: 'personal.zipCode',
  }),
  q('contact_country', 'Country', 'contact', {
    alternatePhrasings: ['Country *', 'Country of residence'],
    expectedFieldType: 'select',
    directProfilePath: 'personal.country',
  }),
  q('contact_address', 'Address', 'contact', {
    alternatePhrasings: ['Street address', 'Current address', 'Home address'],
  }),
  q('contact_linkedin', 'LinkedIn profile URL', 'contact', {
    alternatePhrasings: ['LinkedIn', 'LinkedIn URL', 'LinkedIn profile'],
    expectedFieldType: 'url',
    directProfilePath: 'personal.linkedin',
  }),
  q('contact_github', 'GitHub profile URL', 'contact', {
    alternatePhrasings: ['GitHub', 'GitHub URL', 'GitHub profile'],
    expectedFieldType: 'url',
    directProfilePath: 'personal.github',
  }),
  q('contact_portfolio', 'Portfolio/Website URL', 'contact', {
    alternatePhrasings: ['Website', 'Personal website', 'Portfolio URL', 'Portfolio'],
    expectedFieldType: 'url',
    directProfilePath: 'personal.portfolio',
  }),
];

// ─── Education ───────────────────────────────────────────────────
const education: CommonQuestion[] = [
  q('edu_institution', 'University/School name', 'education', {
    alternatePhrasings: ['School', 'University', 'College', 'Institution', 'Where did you attend school?'],
  }),
  q('edu_degree', 'Degree', 'education', {
    alternatePhrasings: ['Degree type', 'Level of education', 'Highest degree', 'Education level'],
    expectedFieldType: 'select',
  }),
  q('edu_field', 'Field of study', 'education', {
    alternatePhrasings: ['Major', 'Area of study', 'Discipline', 'Concentration'],
  }),
  q('edu_gpa', 'GPA', 'education', {
    alternatePhrasings: ['Grade point average', 'GPA *', 'Academic score'],
    expectedFieldType: 'number',
  }),
  q('edu_start_date', 'Education start date', 'education', {
    alternatePhrasings: ['Start date', 'From date'],
    expectedFieldType: 'date',
  }),
  q('edu_end_date', 'Education end date', 'education', {
    alternatePhrasings: ['End date', 'Graduation date', 'Expected graduation', 'To date'],
    expectedFieldType: 'date',
  }),
  q('edu_highest_level', 'Highest level of education completed', 'education', {
    alternatePhrasings: ['Education level', 'What is your highest degree?'],
    expectedFieldType: 'select',
  }),
  q('edu_certifications', 'Relevant certifications', 'education', {
    alternatePhrasings: ['Certifications', 'Professional certifications', 'Licenses'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
];

// ─── Experience ──────────────────────────────────────────────────
const experience: CommonQuestion[] = [
  q('exp_current_title', 'Current job title', 'experience', {
    alternatePhrasings: ['Job title', 'Current position', 'Title', 'Current role'],
  }),
  q('exp_current_company', 'Current company', 'experience', {
    alternatePhrasings: ['Current employer', 'Company name', 'Organization'],
  }),
  q('exp_years', 'Years of experience', 'experience', {
    alternatePhrasings: ['Total experience', 'Years of relevant experience', 'How many years of experience'],
    expectedFieldType: 'select',
  }),
  q('exp_start_date', 'Start date at current role', 'experience', {
    alternatePhrasings: ['Start date', 'When did you start?'],
    expectedFieldType: 'date',
  }),
  q('exp_responsibilities', 'Current job responsibilities', 'experience', {
    alternatePhrasings: ['Job responsibilities', 'Key responsibilities', 'What do you do in your current role?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('exp_achievements', 'Key achievements', 'experience', {
    alternatePhrasings: ['Notable accomplishments', 'What are you most proud of?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('exp_management', 'Management experience', 'experience', {
    alternatePhrasings: ['Do you have management experience?', 'Team lead experience', 'Have you managed a team?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('exp_team_size', 'Team size managed', 'experience', {
    alternatePhrasings: ['How many people have you managed?', 'Team size'],
    expectedFieldType: 'number',
    requiresAI: true,
  }),
];

// ─── Skills ──────────────────────────────────────────────────────
const skills: CommonQuestion[] = [
  q('skills_programming', 'Programming languages', 'skills', {
    alternatePhrasings: ['Languages', 'Coding languages', 'What programming languages do you know?'],
    requiresAI: true,
  }),
  q('skills_frameworks', 'Frameworks and libraries', 'skills', {
    alternatePhrasings: ['Technologies', 'Tech stack', 'Frameworks'],
    requiresAI: true,
  }),
  q('skills_databases', 'Database technologies', 'skills', {
    alternatePhrasings: ['Databases', 'Database experience'],
    requiresAI: true,
  }),
  q('skills_tools', 'Tools and software', 'skills', {
    alternatePhrasings: ['Software tools', 'Productivity tools', 'Development tools'],
    requiresAI: true,
  }),
  q('skills_proficiency', 'Skill proficiency level', 'skills', {
    alternatePhrasings: ['Proficiency', 'Skill level', 'How proficient are you?', 'Experience level'],
    expectedFieldType: 'select',
  }),
  q('skills_years_specific', 'Years of experience with specific technology', 'skills', {
    alternatePhrasings: ['How many years of experience with', 'Years using'],
    expectedFieldType: 'number',
  }),
  q('skills_cloud', 'Cloud platforms', 'skills', {
    alternatePhrasings: ['AWS experience', 'Cloud experience', 'Azure', 'GCP'],
    requiresAI: true,
  }),
  q('skills_devops', 'DevOps tools and practices', 'skills', {
    alternatePhrasings: ['CI/CD experience', 'DevOps', 'Infrastructure experience'],
    requiresAI: true,
  }),
  q('skills_soft', 'Soft skills', 'skills', {
    alternatePhrasings: ['Interpersonal skills', 'Communication skills'],
    requiresAI: true,
  }),
];

// ─── Availability ────────────────────────────────────────────────
const availability: CommonQuestion[] = [
  q('avail_start_date', 'When can you start?', 'availability', {
    alternatePhrasings: ['Earliest start date', 'Available start date', 'Start date', 'When are you available to start?'],
    expectedFieldType: 'date',
    requiresAI: true,
  }),
  q('avail_relocation', 'Are you willing to relocate?', 'availability', {
    alternatePhrasings: ['Open to relocation', 'Willing to relocate?', 'Would you relocate?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('avail_remote', 'Do you prefer remote, hybrid, or on-site?', 'availability', {
    alternatePhrasings: ['Work location preference', 'Remote preference', 'Remote, hybrid, or office?', 'Preferred work arrangement'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('avail_travel', 'Are you willing to travel?', 'availability', {
    alternatePhrasings: ['Travel requirements', 'Open to travel?', 'Willingness to travel'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('avail_notice_period', 'Notice period', 'availability', {
    alternatePhrasings: ['How much notice do you need?', 'Current notice period'],
    requiresAI: true,
  }),
];

// ─── Compensation ────────────────────────────────────────────────
const compensation: CommonQuestion[] = [
  q('comp_salary_expectation', 'Desired salary', 'compensation', {
    alternatePhrasings: ['Salary expectation', 'Expected salary', 'What salary are you looking for?', 'Compensation expectation'],
    expectedFieldType: 'number',
    requiresAI: true,
  }),
  q('comp_salary_range', 'Salary range', 'compensation', {
    alternatePhrasings: ['Expected salary range', 'Compensation range'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('comp_current_salary', 'Current salary', 'compensation', {
    alternatePhrasings: ['Current compensation', 'What do you currently earn?'],
    expectedFieldType: 'number',
    requiresAI: true,
  }),
  q('comp_currency', 'Preferred currency', 'compensation', {
    alternatePhrasings: ['Currency', 'Salary currency'],
    expectedFieldType: 'select',
  }),
];

// ─── Work Authorization ─────────────────────────────────────────
const workAuth: CommonQuestion[] = [
  q('auth_authorized', 'Are you authorized to work in this country?', 'work_authorization', {
    alternatePhrasings: ['Work authorization', 'Are you legally authorized to work?', 'Do you have the right to work?', 'Eligible to work'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('auth_sponsorship', 'Do you now or will you in the future require sponsorship?', 'work_authorization', {
    alternatePhrasings: ['Visa sponsorship', 'Will you need sponsorship?', 'Do you require visa sponsorship?', 'Sponsorship required'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('auth_visa_type', 'Current visa type', 'work_authorization', {
    alternatePhrasings: ['Visa status', 'Immigration status', 'Work permit type'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('auth_citizenship', 'Citizenship', 'work_authorization', {
    alternatePhrasings: ['Country of citizenship', 'Nationality'],
  }),
];

// ─── Diversity / EEO (all optional, user decides) ───────────────
const diversity: CommonQuestion[] = [
  q('eeo_gender', 'Gender', 'diversity', {
    alternatePhrasings: ['What is your gender?', 'Gender identity', 'Sex'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('eeo_ethnicity', 'Race/Ethnicity', 'diversity', {
    alternatePhrasings: ['Ethnicity', 'Racial background', 'What is your race?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('eeo_veteran', 'Veteran status', 'diversity', {
    alternatePhrasings: ['Are you a veteran?', 'Military service', 'Protected veteran'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('eeo_disability', 'Disability status', 'diversity', {
    alternatePhrasings: ['Do you have a disability?', 'Disability', 'ADA accommodation'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('eeo_lgbtq', 'LGBTQ+ identification', 'diversity', {
    alternatePhrasings: ['Sexual orientation', 'Do you identify as LGBTQ+?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('eeo_pronouns', 'Preferred pronouns', 'diversity', {
    alternatePhrasings: ['Pronouns', 'Your pronouns'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
];

// ─── Behavioral Questions ────────────────────────────────────────
const behavioral: CommonQuestion[] = [
  q('behav_why_role', 'Why are you interested in this role?', 'behavioral', {
    alternatePhrasings: ['Why do you want this job?', 'What interests you about this position?', 'Why are you applying?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_why_company', 'Why do you want to work at this company?', 'behavioral', {
    alternatePhrasings: ['Why this company?', 'What attracts you to our company?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_strengths', 'What are your greatest strengths?', 'behavioral', {
    alternatePhrasings: ['Strengths', 'Key strengths', 'Top skills'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_weaknesses', 'What are your weaknesses?', 'behavioral', {
    alternatePhrasings: ['Areas for improvement', 'What is a weakness?', 'What would you improve about yourself?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_challenge', 'Describe a challenging situation you faced at work', 'behavioral', {
    alternatePhrasings: ['A difficult situation', 'Tell me about a challenge', 'Describe a problem you solved'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_teamwork', 'Describe a time you worked effectively in a team', 'behavioral', {
    alternatePhrasings: ['Teamwork example', 'Collaboration experience', 'How do you work in a team?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_leadership', 'Describe a time you demonstrated leadership', 'behavioral', {
    alternatePhrasings: ['Leadership example', 'Tell me about leading a project'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_conflict', 'How do you handle conflict at work?', 'behavioral', {
    alternatePhrasings: ['Conflict resolution', 'Describe a workplace conflict', 'How do you deal with disagreements?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_failure', 'Tell me about a time you failed', 'behavioral', {
    alternatePhrasings: ['A mistake you made', 'Describe a failure', 'What did you learn from a failure?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_motivation', 'What motivates you?', 'behavioral', {
    alternatePhrasings: ['What drives you?', 'What keeps you motivated?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_goals', 'What are your career goals?', 'behavioral', {
    alternatePhrasings: ['Where do you see yourself in 5 years?', 'Career aspirations', 'Long-term goals'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_initiative', 'Tell me about a time you took initiative', 'behavioral', {
    alternatePhrasings: ['Self-starter example', 'Going above and beyond'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_feedback', 'How do you handle feedback?', 'behavioral', {
    alternatePhrasings: ['Receiving criticism', 'How do you respond to feedback?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_pressure', 'How do you handle pressure or tight deadlines?', 'behavioral', {
    alternatePhrasings: ['Working under pressure', 'How do you manage stress?', 'Deadline management'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('behav_learning', 'How do you stay current with industry trends?', 'behavioral', {
    alternatePhrasings: ['Continuous learning', 'How do you keep your skills up to date?'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
];

// ─── Cover Letter ────────────────────────────────────────────────
const coverLetter: CommonQuestion[] = [
  q('cover_letter', 'Cover letter', 'cover_letter', {
    alternatePhrasings: ['Please provide a cover letter', 'Upload cover letter', 'Write a cover letter'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('cover_additional', 'Additional information', 'cover_letter', {
    alternatePhrasings: ['Anything else you would like us to know?', 'Is there anything else?', 'Additional comments'],
    expectedFieldType: 'textarea',
    requiresAI: true,
  }),
  q('cover_how_heard', 'How did you hear about this position?', 'cover_letter', {
    alternatePhrasings: ['How did you find this job?', 'Referral source', 'Where did you see this posting?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('cover_referral', 'Were you referred by someone?', 'cover_letter', {
    alternatePhrasings: ['Employee referral', 'Referral name', 'Who referred you?'],
    requiresAI: true,
  }),
];

// ─── Legal / Compliance ─────────────────────────────────────────
const legal: CommonQuestion[] = [
  q('legal_background_check', 'Are you willing to undergo a background check?', 'legal', {
    alternatePhrasings: ['Background check consent', 'Do you consent to a background check?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('legal_drug_test', 'Are you willing to take a drug test?', 'legal', {
    alternatePhrasings: ['Drug screening', 'Drug test consent'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('legal_nda', 'Are you bound by any non-compete or NDA?', 'legal', {
    alternatePhrasings: ['Non-compete agreement', 'Are you under a non-compete?'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
  q('legal_age_confirm', 'Are you at least 18 years old?', 'legal', {
    alternatePhrasings: ['Are you over 18?', 'Age confirmation'],
    expectedFieldType: 'select',
    requiresAI: true,
  }),
];

export const COMMON_QUESTIONS: CommonQuestion[] = [
  ...personal,
  ...contact,
  ...education,
  ...experience,
  ...skills,
  ...availability,
  ...compensation,
  ...workAuth,
  ...diversity,
  ...behavioral,
  ...coverLetter,
  ...legal,
];

export const QUESTION_CATEGORIES = [
  'personal',
  'contact',
  'education',
  'experience',
  'skills',
  'availability',
  'compensation',
  'work_authorization',
  'diversity',
  'behavioral',
  'cover_letter',
  'legal',
] as const;

export type QuestionCategory = (typeof QUESTION_CATEGORIES)[number];

export function getQuestionsByCategory(category: string): CommonQuestion[] {
  return COMMON_QUESTIONS.filter((q) => q.category === category);
}

export function getQuestionById(id: string): CommonQuestion | undefined {
  return COMMON_QUESTIONS.find((q) => q.id === id);
}

export function getDirectMappingQuestions(): CommonQuestion[] {
  return COMMON_QUESTIONS.filter((q) => q.directProfilePath && !q.requiresAI);
}

export function getAIRequiredQuestions(): CommonQuestion[] {
  return COMMON_QUESTIONS.filter((q) => q.requiresAI);
}
