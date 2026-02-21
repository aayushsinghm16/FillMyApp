import { findAliasMatch } from '@shared/constants/optionAliases';

export function matchOption(answer: string, options: string[]): string | undefined {
  if (!answer || options.length === 0) return undefined;

  const normalizedAnswer = answer.trim();

  // Layer 1: Exact match
  const exact = options.find((opt) => opt === normalizedAnswer);
  if (exact) return exact;

  // Layer 2: Case-insensitive match
  const lowerAnswer = normalizedAnswer.toLowerCase();
  const caseInsensitive = options.find(
    (opt) => opt.toLowerCase() === lowerAnswer,
  );
  if (caseInsensitive) return caseInsensitive;

  // Layer 3: Contains/substring (both directions)
  // Check if answer is contained in any option
  const answerInOption = options.find((opt) =>
    opt.toLowerCase().includes(lowerAnswer),
  );
  if (answerInOption) return answerInOption;

  // Check if any option is contained in the answer
  const optionInAnswer = options.find(
    (opt) => opt.length > 1 && lowerAnswer.includes(opt.toLowerCase()),
  );
  if (optionInAnswer) return optionInAnswer;

  // Layer 4: Alias lookup
  const aliasMatch = findAliasMatch(normalizedAnswer, options);
  if (aliasMatch) return aliasMatch;

  return undefined;
}
