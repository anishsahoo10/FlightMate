export default function InputField({
  label, id, type = 'text', placeholder, registration, error, ...rest
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        id={id} type={type} placeholder={placeholder}
        className={`rounded-lg border px-3.5 py-2.5 text-sm text-gray-900 outline-none
          transition-all placeholder:text-gray-400
          focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          ${error
            ? 'border-red-400 bg-red-50 focus:ring-red-400 focus:border-red-400'
            : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...registration}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-500">
          {error.message}
        </p>
      )}
    </div>
  )
}
