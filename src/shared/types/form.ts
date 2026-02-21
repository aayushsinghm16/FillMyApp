export interface DetectedField {
  element: HTMLElement;
  tagName: string;
  type: string;
  name: string;
  id: string;
  placeholder: string;
  label: string;
  ariaLabel: string;
  options?: string[];
  inferredPurpose?: string;
}

export interface FillResult {
  field: DetectedField;
  filled: boolean;
  value?: string;
  matchedQuestion?: string;
  error?: string;
}

export interface PageFillSummary {
  totalFields: number;
  filledFields: number;
  skippedFields: number;
  failedFields: number;
  results: FillResult[];
}
