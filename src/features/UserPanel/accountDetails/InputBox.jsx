function InputBox({ title, type = "text", defaultValue, isDisabled = false, id, className = "", register }) {
  return (
    <div className={`w-full space-y-3 ${className}`}>
      <label htmlFor={id} className="text-base font-medium">
        {title}
      </label>
      <input
        type={type}
        id={id}
        defaultValue={defaultValue}
        className="mt-1 h-12 w-full rounded-xl border px-4 disabled:bg-[var(--soft)] disabled:text-[var(--muted)]"
        disabled={isDisabled}
        {...register}
      />
    </div>
  );
}

export default InputBox;
