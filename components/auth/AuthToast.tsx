import { CircleCheck } from "lucide-react"

export interface AuthToastProps {
  message: string
}

/**
 * Success notification shown above the page while an auth flow completes
 * (for example, after account creation and before the role redirect).
 */
export function AuthToast({ message }: AuthToastProps) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center sm:bottom-8">
      <div
        role="status"
        aria-live="polite"
        className="flex max-w-md items-start gap-2.5 rounded-2xl border border-brand-green/20 bg-white px-4 py-3 text-sm leading-relaxed font-medium text-brand-ink shadow-[0_24px_48px_-24px_rgba(23,63,53,0.45)]"
      >
        <CircleCheck
          aria-hidden="true"
          className="mt-0.5 size-[18px] shrink-0 text-brand-green"
        />
        <p>{message}</p>
      </div>
    </div>
  )
}
