import React, { useMemo, useState } from 'react';
import type { SchemaFormProps, FormFieldSchema } from './types';
import { useSchemaForm } from './useSchemaForm';
import { groupFieldsBySection, isFieldVisible } from './conditions';
import './styles.css';

export const SchemaForm: React.FC<SchemaFormProps> = ({
  schema,
  initialValues = {},
  onSubmit,
  submitText = 'Submit',
  wizard = false,
  prevText = 'Previous',
  nextText = 'Next',
  className = '',
}) => {
  const { values, errors, setFieldValue, validate, validateFields } = useSchemaForm(
    schema,
    initialValues
  );
  const steps = useMemo(() => groupFieldsBySection(schema), [schema]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const isWizardActive = wizard && steps.length > 1;
  const activeStep = steps[currentStepIndex] ?? steps[0];
  const fieldsToRender = isWizardActive && activeStep ? activeStep.fields : schema;
  const isLastStep = !isWizardActive || currentStepIndex >= steps.length - 1;

  const handleNext = () => {
    if (!activeStep) return;
    if (validateFields(activeStep.fields)) {
      setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }
  };

  const handlePrev = () => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLastStep) {
      handleNext();
      return;
    }
    if (validate()) {
      onSubmit(values);
    }
  };

  const renderFieldInput = (field: FormFieldSchema) => {
    const val = values[field.name] ?? '';

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            id={field.name}
            className="schema-form-input schema-form-textarea"
            placeholder={field.placeholder}
            value={val}
            onChange={(e) => setFieldValue(field.name, e.target.value)}
          />
        );

      case 'select':
        return (
          <select
            id={field.name}
            className="schema-form-input schema-form-select"
            value={val}
            onChange={(e) => setFieldValue(field.name, e.target.value)}
          >
            <option value="">Select option...</option>
            {field.options?.map((opt) => (
              <option key={String(opt.value)} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      case 'toggle':
        return (
          <label className="schema-form-toggle-wrap">
            <input
              type="checkbox"
              className="schema-form-toggle-checkbox"
              checked={Boolean(values[field.name])}
              onChange={(e) => setFieldValue(field.name, e.target.checked)}
            />
            <span className="schema-form-toggle-slider" />
          </label>
        );

      case 'checkbox':
        return (
          <label className="schema-form-checkbox-wrap">
            <input
              type="checkbox"
              className="schema-form-checkbox"
              checked={Boolean(values[field.name])}
              onChange={(e) => setFieldValue(field.name, e.target.checked)}
            />
            <span>{field.placeholder || field.label}</span>
          </label>
        );

      case 'file':
        return (
          <input
            id={field.name}
            type="file"
            className="schema-form-input schema-form-file-input"
            onChange={(e) => {
              const files = e.target.files;
              setFieldValue(field.name, files && files.length > 0 ? files[0] : null);
            }}
          />
        );

      case 'date-range':
        return (
          <div className="schema-form-date-range-wrap">
            <input
              type="date"
              className="schema-form-input"
              value={val.start || ''}
              onChange={(e) =>
                setFieldValue(field.name, { ...val, start: e.target.value })
              }
            />
            <span className="schema-form-date-sep">to</span>
            <input
              type="date"
              className="schema-form-input"
              value={val.end || ''}
              onChange={(e) =>
                setFieldValue(field.name, { ...val, end: e.target.value })
              }
            />
          </div>
        );

      case 'radio':
        return (
          <div className="schema-form-radio-group">
            {field.options?.map((opt) => (
              <label key={String(opt.value)} className="schema-form-radio-label">
                <input
                  type="radio"
                  name={field.name}
                  value={opt.value}
                  checked={values[field.name] === opt.value}
                  onChange={(e) => setFieldValue(field.name, e.target.value)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        );

      default:
        return (
          <input
            id={field.name}
            type={field.type}
            className="schema-form-input"
            placeholder={field.placeholder}
            value={val}
            onChange={(e) => setFieldValue(field.name, e.target.value)}
          />
        );
    }
  };

  return (
    <form className={`schema-form ${className}`} onSubmit={handleSubmit}>
      {isWizardActive && (
        <div
          className="schema-form-steps"
          style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}
        >
          {steps.map((step, index) => (
            <button
              key={step.name}
              type="button"
              onClick={() => {
                if (index < currentStepIndex) setCurrentStepIndex(index);
              }}
              aria-current={index === currentStepIndex ? 'step' : undefined}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                background: index === currentStepIndex ? '#0f172a' : '#f8fafc',
                color: index === currentStepIndex ? '#ffffff' : '#334155',
                cursor: index < currentStepIndex ? 'pointer' : 'default',
              }}
            >
              {index + 1}. {step.name}
            </button>
          ))}
        </div>
      )}

      <div className="schema-form-grid">
        {fieldsToRender.map((field) => {
          if (!isFieldVisible(field, values)) {
            return null;
          }

          const hasError = Boolean(errors[field.name]);
          const colSpan = field.colSpan ? Math.min(12, Math.max(1, field.colSpan)) : 12;

          return (
            <div
              key={field.name}
              className={`schema-form-group ${hasError ? 'schema-form-group-error' : ''}`}
              style={{ gridColumn: `span ${colSpan}` }}
            >
              <label htmlFor={field.name} className="schema-form-label">
                {field.label}
                {field.required && <span className="schema-form-required">*</span>}
              </label>

              {field.description && (
                <div className="schema-form-desc">{field.description}</div>
              )}

              <div className="schema-form-control-wrap">{renderFieldInput(field)}</div>

              {hasError && <div className="schema-form-error-msg">{errors[field.name]}</div>}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
        {isWizardActive && currentStepIndex > 0 && (
          <button
            type="button"
            className="schema-form-submit-btn"
            onClick={handlePrev}
          >
            {prevText}
          </button>
        )}

        {isLastStep ? (
          <button type="submit" className="schema-form-submit-btn">
            {submitText}
          </button>
        ) : (
          <button
            type="button"
            className="schema-form-submit-btn"
            onClick={handleNext}
          >
            {nextText}
          </button>
        )}
      </div>
    </form>
  );
};
