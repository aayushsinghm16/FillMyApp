import { inferFieldPurpose } from '../constants/fieldPatterns';

interface FieldAttributes {
  name: string;
  id: string;
  placeholder: string;
  label: string;
  ariaLabel: string;
}

export function analyzeFieldAttributes(attrs: FieldAttributes): string | undefined {
  // Check each attribute in priority order
  const sources = [
    attrs.name,
    attrs.id,
    attrs.placeholder,
    attrs.label,
    attrs.ariaLabel,
  ];

  for (const source of sources) {
    if (!source) continue;
    const purpose = inferFieldPurpose(source);
    if (purpose) return purpose;
  }

  return undefined;
}
