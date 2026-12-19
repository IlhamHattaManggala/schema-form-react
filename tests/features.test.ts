import { describe, it, expect } from 'vitest';
import { groupFieldsBySection, isFieldVisible } from '../src/conditions';
import type { FormFieldSchema } from '../src/types';

describe('schema-form-react conditional fields & wizard sections', () => {
  it('evaluates dependsOn rules (equals, notEquals, in)', () => {
    const companyField: FormFieldSchema = {
      name: 'company',
      label: 'Company',
      type: 'text',
      dependsOn: { field: 'accountType', equals: 'business' },
    };
    const taxField: FormFieldSchema = {
      name: 'taxId',
      label: 'Tax ID',
      type: 'text',
      dependsOn: { field: 'country', in: ['ID', 'SG'] },
    };
    const noteField: FormFieldSchema = {
      name: 'note',
      label: 'Note',
      type: 'text',
      dependsOn: { field: 'status', notEquals: 'archived' },
    };

    expect(isFieldVisible(companyField, { accountType: 'business' })).toBe(true);
    expect(isFieldVisible(companyField, { accountType: 'personal' })).toBe(false);

    expect(isFieldVisible(taxField, { country: 'ID' })).toBe(true);
    expect(isFieldVisible(taxField, { country: 'US' })).toBe(false);

    expect(isFieldVisible(noteField, { status: 'active' })).toBe(true);
    expect(isFieldVisible(noteField, { status: 'archived' })).toBe(false);
  });

  it('evaluates showIf object and callback rules', () => {
    const objField: FormFieldSchema = {
      name: 'discount',
      label: 'Discount',
      type: 'number',
      showIf: { hasPromo: true, tier: 'pro' },
    };
    const fnField: FormFieldSchema = {
      name: 'reason',
      label: 'Reason',
      type: 'textarea',
      showIf: (values) => Number(values.amount) > 1000,
    };

    expect(isFieldVisible(objField, { hasPromo: true, tier: 'pro' })).toBe(true);
    expect(isFieldVisible(objField, { hasPromo: true, tier: 'free' })).toBe(false);

    expect(isFieldVisible(fnField, { amount: 1500 })).toBe(true);
    expect(isFieldVisible(fnField, { amount: 500 })).toBe(false);
  });

  it('groups fields by section for wizard mode', () => {
    const schema: FormFieldSchema[] = [
      { name: 'name', label: 'Name', type: 'text', section: 'Profile' },
      { name: 'email', label: 'Email', type: 'email', section: 'Profile' },
      { name: 'plan', label: 'Plan', type: 'select', section: 'Billing' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ];

    const steps = groupFieldsBySection(schema);
    expect(steps.map((s) => s.name)).toEqual(['Profile', 'Billing', 'General']);
    expect(steps[0].fields).toHaveLength(2);
    expect(steps[1].fields).toHaveLength(1);
    expect(steps[2].fields).toHaveLength(1);
  });
});
