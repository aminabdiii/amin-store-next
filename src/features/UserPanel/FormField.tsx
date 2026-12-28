import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { useId } from "react";

export default function FormField({
  label,
  error,
  registration,
  required = false,
  as: Tag = "input",
  ...props
}: {
  label: string;
  error?: FieldError;
  registration: UseFormRegisterReturn;
  as?: "input" | "textarea" | "select";
  required?: boolean;
  type?: string;
  placeholder?: string;
  rows?: number;
  children?: React.ReactNode;
  autoComplete?: string;
  min?: number;
  max?: number;
  step?: string;
  lang?: string;
  "data-initial-focus"?: boolean;
  dir?: string;
  maxLength?: number;
  minLength?: number;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </label>
      <Tag
        {...props}
        {...registration}
        id={id}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && (
        <p id={id + "-error"} role="alert">
          {error.message}
        </p>
      )}
    </div>
  );
}
