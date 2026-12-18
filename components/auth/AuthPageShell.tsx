import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { AuthShowcase } from "@/components/auth/AuthShowcase"
import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { Logo } from "@/components/shared/Logo"
import { routes } from "@/constants/navigation"
import type { AuthShowcaseContent } from "@/types/auth"

const DEFAULT_CONTENT_WIDTH = "max-w-[460px] xl:max-w-[480px]"

export interface AuthPageShellProps {
  /** Brand-showcase copy and image for the left panel. */
  showcase: AuthShowcaseContent
  /** Label for the top-right "Back to home" link. */
  backToHomeLabel: string
  /** Width utilities for the form column; defaults to the login width. */
  contentWidthClassName?: string
  children: ReactNode
}

/**
 * Shared split-screen shell for the CaterPro auth pages: branded showcase on
 * the left, cream form canvas with soft organic shapes and botanical line art
 * on the right, and a compact logo header on small screens.
 */
export function AuthPageShell({
  showcase,
  backToHomeLabel,
  contentWidthClassName = DEFAULT_CONTENT_WIDTH,
  children,
}: AuthPageShellProps) {
  return (
    <div className="min-h-svh bg-brand-cream lg:grid lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)]">
      <AuthShowcase content={showcase} />

      <main className="relative isolate flex min-h-svh flex-col overflow-hidden px-5 py-5 sm:px-8 sm:py-8 lg:px-8 lg:py-8 xl:px-12 2xl:px-16">
        {/* Soft organic shapes + botanical line art, echoing the homepage. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-28 -right-24 size-96 rounded-full bg-white/60" />
          <div className="absolute -bottom-32 -left-28 size-80 rounded-full bg-brand-border/35" />
          <BotanicalSprig className="absolute right-4 bottom-8 hidden w-28 rotate-12 text-brand-green/10 xl:block" />
        </div>

        <div
          className={`mx-auto flex w-full flex-1 flex-col ${contentWidthClassName}`}
        >
          <header className="flex items-center justify-between gap-3">
            <Logo className="lg:hidden" />

            <Link
              href={routes.home}
              className="group ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-brand-green/80 transition-colors duration-200 hover:bg-white/70 hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green motion-reduce:transition-none"
            >
              <ArrowLeft
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
              />
              {backToHomeLabel}
            </Link>
          </header>

          <div className="flex flex-1 flex-col justify-center py-5 sm:py-8 lg:py-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
