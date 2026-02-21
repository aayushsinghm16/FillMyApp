import type { UserProfile } from '../types/profile';
import type { CommonQuestion } from '../types/qa';

export interface PromptMessage {
  type: 'text';
  text: string;
  cache_control?: { type: 'ephemeral' };
}

export interface QAPrompt {
  system: string;
  userMessages: PromptMessage[];
}

export function buildQAPrompt(
  profile: UserProfile,
  questions: CommonQuestion[],
): QAPrompt {
  const system = `You are a job application assistant. You help candidates answer job application form questions based on their professional profile.

Rules:
- Answer each question concisely and professionally
- Use the candidate's actual experience, skills, and background
- For behavioral questions, use the STAR method (Situation, Task, Action, Result) when appropriate
- Keep answers to 2-4 sentences for short-answer questions, 1-2 paragraphs for long-answer questions
- Be honest — don't fabricate experience the candidate doesn't have
- For questions about salary, give a reasonable range based on the candidate's experience level
- For yes/no or select questions, give a direct answer
- Respond in JSON format as specified`;

  const profileSerialized = JSON.stringify(
    {
      name: `${profile.personal.firstName} ${profile.personal.lastName}`,
      headline: profile.personal.headline,
      email: profile.personal.email,
      location: [profile.personal.city, profile.personal.state, profile.personal.country]
        .filter(Boolean)
        .join(', '),
      summary: profile.summary,
      skills: profile.skills.map((s) => ({
        name: s.name,
        years: s.years,
        level: s.level,
        category: s.category,
      })),
      experience: profile.experience.map((e) => ({
        title: e.title,
        company: e.company,
        duration: `${e.startDate} - ${e.endDate || 'Present'}`,
        description: e.description,
        achievements: e.achievements,
      })),
      education: profile.education.map((e) => ({
        degree: e.degree,
        field: e.field,
        institution: e.institution,
        gpa: e.gpa,
      })),
    },
    null,
    2,
  );

  const questionList = questions
    .map((q, i) => `${i + 1}. [id: ${q.id}] ${q.question} (type: ${q.expectedFieldType})`)
    .join('\n');

  const userMessages: PromptMessage[] = [
    {
      type: 'text',
      text: `Here is the candidate's professional profile:\n\n${profileSerialized}`,
      cache_control: { type: 'ephemeral' },
    },
    {
      type: 'text',
      text: `Please answer the following job application questions for this candidate. Return your response as a JSON array where each element has "id" (the question id) and "answer" (your response).

Questions:
${questionList}

Respond with ONLY a valid JSON array, no markdown code fences:
[{"id": "question_id", "answer": "your answer"}, ...]`,
    },
  ];

  return { system, userMessages };
}
