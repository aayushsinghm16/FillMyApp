import { v4 as uuid } from 'uuid';
import type { UserProfile } from '@shared/types/profile';
import type { QAEntry } from '@shared/types/qa';
import type { CommonQuestion } from '@shared/types/qa';
import { getDirectMappingQuestions } from '@shared/constants/commonQuestions';

export function generateDirectMappingEntries(
  profile: UserProfile,
  existingEntries: QAEntry[],
): QAEntry[] {
  const directQuestions = getDirectMappingQuestions();
  const existingByQuestionId = new Map(
    existingEntries
      .filter((e) => e.isUserEdited)
      .map((e) => [e.questionId, e]),
  );

  const entries: QAEntry[] = [];

  for (const question of directQuestions) {
    // Skip if user has manually edited this entry
    if (existingByQuestionId.has(question.id)) {
      entries.push(existingByQuestionId.get(question.id)!);
      continue;
    }

    const answer = resolveProfilePath(profile, question.directProfilePath!);
    if (!answer) continue;

    const existing = existingEntries.find((e) => e.questionId === question.id);

    entries.push({
      id: existing?.id ?? uuid(),
      questionId: question.id,
      question: question.question,
      answer,
      fieldType: question.expectedFieldType,
      alternateQuestions: question.alternatePhrasings,
      confidence: 1.0,
      source: 'direct',
      isUserEdited: false,
    });
  }

  return entries;
}

function resolveProfilePath(profile: UserProfile, path: string): string {
  // Handle concatenation: "personal.firstName+personal.lastName"
  if (path.includes('+')) {
    return path
      .split('+')
      .map((p) => getNestedValue(profile, p.trim()))
      .filter(Boolean)
      .join(' ');
  }

  return getNestedValue(profile, path);
}

function getNestedValue(obj: unknown, path: string): string {
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current == null || typeof current !== 'object') return '';
    current = (current as Record<string, unknown>)[part];
  }

  if (current == null) return '';
  if (typeof current === 'string') return current;
  if (typeof current === 'number') return String(current);
  return '';
}

export function mergeEntries(
  directEntries: QAEntry[],
  existingEntries: QAEntry[],
): QAEntry[] {
  const merged = new Map<string, QAEntry>();

  // Add existing entries first
  for (const entry of existingEntries) {
    merged.set(entry.questionId, entry);
  }

  // Override with direct mapping entries (unless user-edited)
  for (const entry of directEntries) {
    const existing = merged.get(entry.questionId);
    if (existing?.isUserEdited) continue;
    merged.set(entry.questionId, entry);
  }

  return Array.from(merged.values());
}
