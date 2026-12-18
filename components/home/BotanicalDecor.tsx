import { cn } from "@/lib/utils"

export interface BotanicalSprigProps {
  className?: string
}

/**
 * Decorative hand-drawn leaf sprig. Purely presentational — hidden from
 * assistive technology and coloured through `currentColor`.
 */
export function BotanicalSprig({ className }: BotanicalSprigProps) {
  return (
    <svg
      viewBox="0 0 140 220"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M76 216C68 170 60 124 70 80c6-26 18-50 36-70"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M70 188c-22-3-38-17-46-40 24 4 40 18 46 40Z"
        fill="currentColor"
        opacity="0.6"
      />
      <path
        d="M68 170c22-4 38-18 46-42-24 5-40 20-46 42Z"
        fill="currentColor"
        opacity="0.42"
      />
      <path
        d="M64 144c-20-3-35-15-43-36 22 4 37 16 43 36Z"
        fill="currentColor"
        opacity="0.55"
      />
      <path
        d="M64 126c20-4 35-16 43-38-22 4-37 17-43 38Z"
        fill="currentColor"
        opacity="0.4"
      />
      <path
        d="M64 100c-17-3-30-13-37-31 19 3 31 13 37 31Z"
        fill="currentColor"
        opacity="0.5"
      />
      <path
        d="M68 84c17-4 30-15 36-33-19 4-31 15-36 33Z"
        fill="currentColor"
        opacity="0.38"
      />
      <path
        d="M72 58c-13-3-23-11-28-25 15 2 24 11 28 25Z"
        fill="currentColor"
        opacity="0.45"
      />
      <path
        d="M79 44c13-4 23-13 27-28-15 4-24 13-27 28Z"
        fill="currentColor"
        opacity="0.36"
      />
      <path
        d="M88 24c-7-4-12-10-13-19 8 3 12 9 13 19Z"
        fill="currentColor"
        opacity="0.4"
      />
    </svg>
  )
}
