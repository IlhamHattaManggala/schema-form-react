import type { FormFieldSchema } from './types';

export interface FormSectionStep {
  name: string;
  fields: FormFieldSchema[];
}

export function isFieldVisible(
  field: FormFieldSchema,
  values: Record<string, any>
): boolean {
  if (field.condition && !field.condition(values)) {
    return false;
  }

  if (field.dependsOn) {
    const depVal = values[field.dependsOn.field];
    if ('equals' in field.dependsOn && depVal !== field.dependsOn.equals) {
      return false;
    }
    if ('notEquals' in field.dependsOn && depVal === field.dependsOn.notEquals) {
      return false;
    }
    if (Array.isArray(field.dependsOn.in) && !field.dependsOn.in.includes(depVal)) {
      return false;
    }
  }

  if (field.showIf) {
    if (typeof field.showIf === 'function') {
      if (!field.showIf(values)) return false;
    } else {
      const allMatch = Object.entries(field.showIf).every(
        ([key, expected]) => values[key] === expected
      );
      if (!allMatch) return false;
    }
  }

  return true;
}

export function groupFieldsBySection(schema: FormFieldSchema[]): FormSectionStep[] {
  const map = new Map<string, FormFieldSchema[]>();

  schema.forEach((field) => {
    const sectionName = field.section?.trim() || 'General';
    const existing = map.get(sectionName) ?? [];
    existing.push(field);
    map.set(sectionName, existing);
  });

  return Array.from(map.entries()).map(([name, fields]) => ({ name, fields }));
}
