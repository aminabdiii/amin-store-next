import { useId } from "react";

export default function FormField({
  label,
  error,
  registration,
  required = false,
  as: Tag = "input",
  ...props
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
