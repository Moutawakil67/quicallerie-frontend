export function Select({
  label,
  id,
  error,
  children,
  className = '',
  required = false,
  ...props
}) {
  const selectId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-bold text-brand-primary">
          {label}
          {required && <span className="ml-1 text-brand-accent">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`min-h-[48px] w-full rounded-lg border-[1.5px] bg-white px-3.5 text-base font-medium text-brand-primary focus:border-btp-info focus:outline-none ${
          error ? 'border-btp-danger' : 'border-slate-300'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs font-semibold text-btp-danger">{error}</p>}
    </div>
  );
}
