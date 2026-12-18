import { cn } from "@/lib/utils"

/**
 * Shared visual primitives for the CaterPro auth forms (login + registration).
 * Centralised here so both forms — and future auth screens — keep exactly the
 * same field, label, button, link and error styling.
 */

export const authFieldClassName = cn(
  "h-12 w-full rounded-xl border border-brand-border bg-brand-cream/70 text-[15px] text-brand-ink",
  "shadow-[inset_0_1px_2px_rgba(23,63,53,0.04)] outline-none",
  "transition-[border-color,background-color,box-shadow] duration-200 ease-out",
  "placeholder:text-brand-muted/80",
  "hover:border-brand-green/30",
  "focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-brand-green/15",
  "disabled:cursor-not-allowed disabled:opacity-65",
  "aria-invalid:border-brand-terracotta aria-invalid:bg-brand-terracotta/5 aria-invalid:hover:border-brand-terracotta aria-invalid:focus:border-brand-terracotta aria-invalid:focus:ring-brand-terracotta/15",
  "motion-reduce:transition-none"
)

export const authLabelClassName =
  "mb-2 block text-[13px] font-semibold tracking-[0.01em] text-brand-ink"

export const authFieldErrorClassName =
  "mt-2 flex items-start gap-1.5 text-[13px] leading-snug font-medium text-brand-ink"

export const authLinkClassName =
  "rounded-sm font-semibold text-brand-terracotta-dark underline-offset-4 transition-colors duration-200 hover:text-brand-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green motion-reduce:transition-none"

/** Forest-green pill matching the homepage `ActionLink` primary button. */
export const authPrimaryButtonClassName = cn(
  "group/cta inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6",
  "bg-brand-green text-[15px] font-semibold tracking-[0.01em] text-white",
  "shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)]",
  "transition-[background-color,box-shadow,transform,opacity] duration-200 ease-out",
  "hover:bg-brand-green-dark active:translate-y-px",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
  "disabled:cursor-wait disabled:opacity-80 disabled:active:translate-y-0 disabled:hover:bg-brand-green",
  "motion-reduce:transition-none"
)

/** White outline pill used for the Google auth action. */
export const authGoogleButtonClassName = cn(
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-brand-green/20 bg-white px-6",
  "text-[15px] font-semibold text-brand-ink",
  "shadow-[0_10px_24px_-20px_rgba(23,63,53,0.6)]",
  "transition-[border-color,background-color,transform,opacity] duration-200 ease-out",
  "hover:border-brand-green/40 hover:bg-brand-cream/70 active:translate-y-px",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
  "disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 disabled:hover:border-brand-green/20 disabled:hover:bg-white",
  "motion-reduce:transition-none"
)

/** "or continue with" rule between the primary action and social buttons. */
export const authDividerClassName = "my-5 flex items-center gap-3.5 sm:my-6"
