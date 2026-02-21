export type FieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'email'
  | 'phone'
  | 'url'
  | 'number'
  | 'date';

export type QASource = 'direct' | 'ai_generated' | 'manual' | 'learned';

export interface QAEntry {
  id: string;
  questionId: string;
  question: string;
  answer: string;
  fieldType: FieldType;
  alternateQuestions: string[];
  confidence: number;
  source: QASource;
  isUserEdited: boolean;
}

export interface CommonQuestion {
  id: string;
  question: string;
  alternatePhrasings: string[];
  category: string;
  expectedFieldType: FieldType;
  directProfilePath?: string;
  requiresAI: boolean;
}
