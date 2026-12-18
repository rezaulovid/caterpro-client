import Image from "next/image"
import { CircleCheck, Sparkles } from "lucide-react"

import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { Logo } from "@/components/shared/Logo"
import type { AuthShowcaseContent } from "@/types/auth"

export interface AuthShowcaseProps {
  content: AuthShowcaseContent
}

/**
 * Left-hand brand panel for the auth split screens (login + registration):
 * the homepage hero photograph under a forest-green overlay, the original
 * CaterPro logo and wordmark, the brand headline and subtle botanical line
 * art. Hidden on small screens where the form takes the full width.
 */
export function AuthShowcase({ content }: AuthShowcaseProps) {
  return (
    <aside
      aria-label="About CaterPro"
      className="relative hidden p-3 lg:sticky lg:top-0 lg:block lg:h-svh xl:p-4"
    >
      <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-brand-green p-8 text-brand-cream shadow-[0_36px_70px_-42px_rgba(23,63,53,0.95)] xl:rounded-[2.25rem] xl:p-10 2xl:p-12">
        <Image
          src={content.image.src}
          alt={content.image.alt}
          fill
          preload
          sizes="(min-width: 1024px) 54vw, 100vw"
          className="-z-20 object-cover object-[center_58%]"
        />

        {/* Elegant forest-green overlay keeps the copy legible over the photo. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-brand-green/70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-green/90 via-brand-green/35 to-brand-green/95"
        />

        {/* Decorative rings and botanical line art, echoing the homepage. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 size-[24rem] rounded-full border border-white/10" />
          <div className="absolute -right-12 -bottom-32 size-[22rem] rounded-full border border-white/10" />
          <BotanicalSprig className="absolute top-8 right-5 w-24 rotate-12 text-brand-cream/20 xl:w-28" />
          <BotanicalSprig className="absolute -left-5 bottom-24 w-32 -rotate-12 -scale-x-100 text-brand-terracotta-light/30" />
        </div>

        <div className="relative z-10">
          <Logo variant="light" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-center py-10">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.16em] text-brand-cream uppercase shadow-[0_8px_20px_-16px_rgba(0,0,0,0.6)] backdrop-blur-sm xl:text-[11px]">
            <Sparkles
              aria-hidden="true"
              className="size-3.5 shrink-0 text-brand-terracotta-light"
            />
            {content.badge}
          </p>

          <p className="mt-6 font-display text-[2.15rem] leading-[1.1] font-bold tracking-[-0.02em] text-balance text-white xl:text-[2.8rem] 2xl:text-[3.15rem]">
            {content.titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>

          <span
            aria-hidden="true"
            className="mt-7 block h-px w-14 bg-brand-terracotta-light/80"
          />

          <p className="mt-5 max-w-md text-[15px] leading-[1.8] text-brand-cream/85 xl:text-base">
            {content.description}
          </p>
        </div>

        <ul
          role="list"
          className="relative z-10 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-white/15 pt-6"
        >
          {content.trustPoints.map((point) => (
            <li
              key={point}
              className="flex items-center gap-2 text-[13px] font-medium text-brand-cream/85"
            >
              <CircleCheck
                aria-hidden="true"
                className="size-4 shrink-0 text-brand-terracotta-light"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
