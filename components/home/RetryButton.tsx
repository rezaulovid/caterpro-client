"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { RefreshCw } from "lucide-react"

import { cn } from "@/lib/utils"

export interface RetryButtonProps {
  label?: string
  pendingLabel?: string
  className?: string
}

/**
 * Re-runs the current server component tree (including its data fetches) so a
 * failed homepage request can be retried without a full page reload.
 */
export function RetryButton({
  label = "Try Again",
  pendingLabel = "Retrying…",
  className,
}: RetryButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleRetry = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleRetry}
      disabled={isPending}
      className={cn(
        "group/retry inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)] outline-none transition-[background-color,transform] duration-200 hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green active:translate-y-px disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none",
        className
      )}
    >
      <RefreshCw
        aria-hidden="true"
        className={cn(
          "size-4 transition-transform duration-300 motion-reduce:transition-none",
          isPending ? "animate-spin motion-reduce:animate-none" : "group-hover/retry:rotate-45"
        )}
      />
      {isPending ? pendingLabel : label}
    </button>
  )
}
