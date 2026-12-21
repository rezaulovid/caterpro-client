import { AlertTriangle, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

/** Shared form control styling (inputs, selects, textareas). */
export const fieldControlClasses =
  "w-full rounded-xl border border-admin-line bg-admin-ivory px-3.5 text-sm text-admin-ink placeholder:text-admin-muted/65 outline-none transition-[border-color,box-shadow] focus:border-admin-forest/45 focus:ring-4 focus:ring-admin-forest/10 disabled:cursor-not-allowed disabled:bg-admin-cream/50 disabled:opacity-70 aria-invalid:border-admin-danger/60"

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldControlClasses, "h-10", className)} {...props} />
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(fieldControlClasses, "min-h-24 py-2.5 leading-relaxed", className)}
      {...props}
    />
  )
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Optional placeholder rendered as a disabled empty option. */
  placeholder?: string
}

export function Select({ className, placeholder, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          fieldControlClasses,
          "h-10 cursor-pointer appearance-none pr-9",
          className
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-admin-muted"
      />
    </div>
  )
}

export interface FormFieldProps {
  label: string
  htmlFor?: string
  hint?: string
  error?: string | null
  required?: boolean
  className?: string
  children: React.ReactNode
}

/** Label + control + hint/error wrapper for admin forms. */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-xs font-semibold tracking-wide text-admin-ink"
      >
        {label}
        {required ? <span className="text-admin-orange">*</span> : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-admin-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-admin-muted">{hint}</p>
      ) : null}
    </div>
  )
}

export interface CheckboxFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string
  description?: string
}

/** Checkbox row used for visibility, featured and active flags in admin forms. */
export function CheckboxField({
  label,
  description,
  className,
  id,
  ...props
}: CheckboxFieldProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border border-admin-line bg-admin-cream/35 px-3.5 py-3 transition-colors hover:border-admin-forest/20",
        className
      )}
    >
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[#193d32]"
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-admin-ink">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-[11px] leading-relaxed text-admin-muted">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
}

/** Inline alert used to surface server-side validation or conflict errors. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-[#f3c4c2] bg-[#fff6f5] px-3.5 py-3 text-xs leading-relaxed text-[#b33838]"
    >
      <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}
