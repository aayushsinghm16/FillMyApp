// Maps canonical answers to common form option variants
export const TECH_ALIASES: Record<string, string[]> = {
  'javascript': ['javascript', 'js', 'javascript (js)', 'ecmascript'],
  'typescript': ['typescript', 'ts', 'typescript (ts)'],
  'python': ['python', 'python3', 'python 3'],
  'java': ['java', 'java (programming language)'],
  'c#': ['c#', 'csharp', 'c sharp', 'c-sharp'],
  'c++': ['c++', 'cpp', 'cplusplus', 'c plus plus'],
  'react': ['react', 'react.js', 'reactjs', 'react js'],
  'angular': ['angular', 'angular.js', 'angularjs'],
  'vue': ['vue', 'vue.js', 'vuejs', 'vue js'],
  'node': ['node', 'node.js', 'nodejs', 'node js'],
  'express': ['express', 'express.js', 'expressjs'],
  'next': ['next', 'next.js', 'nextjs', 'next js'],
  'django': ['django', 'django (python)'],
  'flask': ['flask', 'flask (python)'],
  'spring': ['spring', 'spring boot', 'spring framework'],
  'postgresql': ['postgresql', 'postgres', 'psql', 'pg'],
  'mysql': ['mysql', 'my sql'],
  'mongodb': ['mongodb', 'mongo', 'mongo db'],
  'redis': ['redis', 'redis db'],
  'aws': ['aws', 'amazon web services', 'amazon aws'],
  'gcp': ['gcp', 'google cloud', 'google cloud platform'],
  'azure': ['azure', 'microsoft azure', 'ms azure'],
  'docker': ['docker', 'docker containers'],
  'kubernetes': ['kubernetes', 'k8s'],
  'git': ['git', 'git (version control)'],
  'linux': ['linux', 'gnu/linux'],
  'terraform': ['terraform', 'hashicorp terraform'],
  'graphql': ['graphql', 'graph ql'],
  'rest': ['rest', 'rest api', 'restful', 'restful api'],
  'sql': ['sql', 'structured query language'],
};

export const BOOLEAN_ALIASES: Record<string, string[]> = {
  'yes': ['yes', 'true', 'y', '1', 'i do', 'i am', 'i have', 'i will', 'affirmative', 'correct', 'absolutely'],
  'no': ['no', 'false', 'n', '0', 'i do not', "i don't", 'i am not', "i'm not", 'i will not', 'negative', 'none'],
};

export const EXPERIENCE_LEVEL_ALIASES: Record<string, string[]> = {
  'beginner': ['beginner', 'basic', 'entry', 'entry level', 'entry-level', 'novice', 'junior', '0-1 years', 'less than 1 year', '<1 year'],
  'intermediate': ['intermediate', 'mid', 'mid level', 'mid-level', 'moderate', 'some experience', '2-4 years', '1-3 years'],
  'advanced': ['advanced', 'senior', 'experienced', 'proficient', 'strong', '5-7 years', '5+ years', '4-6 years'],
  'expert': ['expert', 'master', 'lead', 'principal', 'staff', '8+ years', '10+ years', '7+ years'],
};

export const DEGREE_ALIASES: Record<string, string[]> = {
  'high school': ['high school', 'hs', 'high school diploma', 'ged', 'secondary education'],
  'associate': ['associate', "associate's", 'associates', 'associate degree', 'aa', 'as', '2-year degree'],
  'bachelor': ['bachelor', "bachelor's", 'bachelors', 'bs', 'ba', 'b.s.', 'b.a.', 'undergraduate', '4-year degree'],
  'master': ['master', "master's", 'masters', 'ms', 'ma', 'mba', 'm.s.', 'm.a.', 'graduate degree'],
  'doctorate': ['doctorate', 'phd', 'ph.d.', 'doctoral', 'doctor of philosophy'],
};

export function findAliasMatch(answer: string, options: string[]): string | undefined {
  const normalizedAnswer = answer.toLowerCase().trim();
  const allAliases = { ...TECH_ALIASES, ...BOOLEAN_ALIASES, ...EXPERIENCE_LEVEL_ALIASES, ...DEGREE_ALIASES };

  // Find which canonical value the answer maps to
  let canonicalKey: string | undefined;
  for (const [key, aliases] of Object.entries(allAliases)) {
    if (key === normalizedAnswer || aliases.some((a) => a === normalizedAnswer)) {
      canonicalKey = key;
      break;
    }
  }

  if (!canonicalKey) return undefined;

  // Check if any option matches any alias of that canonical value
  const aliases = allAliases[canonicalKey];
  if (!aliases) return undefined;

  for (const option of options) {
    const normalizedOption = option.toLowerCase().trim();
    if (aliases.some((alias) => normalizedOption === alias || normalizedOption.includes(alias))) {
      return option;
    }
  }

  return undefined;
}
