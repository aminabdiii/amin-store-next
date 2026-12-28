export default function AuthField({
  label,
  error,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const { name } = input;
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      <input
        {...input}
        id={name}
        dir={name === "fullName" ? "auto" : "ltr"}
        className="min-h-12 w-full rounded-xl border px-4 aria-invalid:border-[var(--danger)]"
        aria-invalid={!!error}
        aria-describedby={error ? name + "-error" : undefined}
      />
      {error && (
        <span id={name + "-error"} role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </span>
      )}
    </div>
  );
}
