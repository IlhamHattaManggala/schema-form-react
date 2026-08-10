# Architecture & Technical Design

This document details the architectural layout, form schema validation engine, and input control composition of `@manggala31/schema-form-react`.

---

## 1. Overview & System Philosophy

`@manggala31/schema-form-react` operates on three design principles:

1. **Schema Driven Abstraction**: Form field configuration is entirely specified via JSON data structures, eliminating repetitive boilerplate input markup.
2. **State & Error Synchronization**: Input values and validation error messages are held in synchronized state maps. Validation runs on blur and form submission.
3. **Control Factory Pattern**: Form controls (Text, Select, Number, Toggle, Textarea, Radio, Checkbox) are dynamically resolved by a control factory dispatcher based on the `type` property.

---

## 2. Component Composition

```
+-----------------------------------------------------------+
|                        SchemaForm                         |
|  - Manages values state: Record<string, any>              |
|  - Manages errors state: Record<string, string>           |
|  - Runs validation on form submit                         |
+-----------------------------+-----------------------------+
                              |
                     +--------+--------+
                     |                 |
                     v                 v
          +------------------+  +------------------+
          | Control Factory  |  |   Submit Button  |
          | - Text Input     |  | - Loading state  |
          | - Select Dropdown|  | - Custom Label   |
          | - Toggle Switch  |  +------------------+
          +------------------+
```

---

## 3. Data Interface Specifications

```ts
export type FieldType = 'text' | 'number' | 'email' | 'password' | 'textarea' | 'select' | 'toggle' | 'radio' | 'checkbox';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FormFieldSchema {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  options?: SelectOption[];
  validate?: (value: any) => string | undefined;
}
```

---

## 4. CSS Isolation

- **Class Namespacing**: All CSS styles use `.schema-form-*` class prefix.
- **CSS Custom Properties**: Form colors, borders, and input focus rings are controlled via `--schema-form-*` variables.
