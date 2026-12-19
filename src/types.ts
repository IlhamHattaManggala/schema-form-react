export type FieldType =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'textarea'
  | 'select'
  | 'toggle'
  | 'radio'
  | 'checkbox'
  | 'file'
  | 'date-range';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FieldDependencyRule {
  field: string;
  equals?: any;
  notEquals?: any;
  in?: any[];
}

export interface FormFieldSchema {
  name: string;
  label: string;
  type: FieldType;
  section?: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  options?: SelectOption[];
  colSpan?: number; // 1 to 12
  dependsOn?: FieldDependencyRule;
  showIf?: Record<string, any> | ((values: Record<string, any>) => boolean);
  condition?: (values: Record<string, any>) => boolean;
  validate?: (value: any) => string | undefined;
}

export interface SchemaFormProps {
  schema: FormFieldSchema[];
  initialValues?: Record<string, any>;
  onSubmit: (values: Record<string, any>) => void;
  submitText?: string;
  wizard?: boolean;
  prevText?: string;
  nextText?: string;
  className?: string;
}
