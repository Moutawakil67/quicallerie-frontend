export function Input({
  label,
  id,
  error,
  hint,
  className = '',
  required = false,
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold text-brand-primary">
          {label}
          {required && <span className="ml-1 text-brand-accent">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`min-h-[48px] w-full rounded-lg border-[1.5px] bg-white px-3.5 text-base font-medium text-brand-primary placeholder:text-slate-400 focus:border-btp-info focus:outline-none ${
          error ? 'border-btp-danger bg-btp-danger-light/30' : 'border-slate-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-semibold text-btp-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
