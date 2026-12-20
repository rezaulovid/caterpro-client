import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { Logo } from "@/components/shared/Logo"
import { NewsletterForm } from "@/components/shared/NewsletterForm"
import { SocialIcon } from "@/components/shared/SocialIcon"
import {
  contactDetails,
  footerContent,
  footerLegalLinks,
  footerLinkGroups,
  siteConfig,
  socialLinks,
} from "@/constants/navigation"
import { cn } from "@/lib/utils"
import type { ContactDetail, FooterLinkGroup } from "@/types/navigation"

const contactIcons = {
  email: Mail,
  phone: Phone,
  address: MapPin,
} as const

// Extra vertical padding below `sm` gives each link a ~40px touch target.
const footerLinkClassName =
  "inline-flex items-center rounded-sm py-2 text-sm text-brand-cream/85 transition-colors duration-200 hover:text-brand-terracotta-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream sm:py-0"

function FooterHeading({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <h2
      className={cn(
        "font-display text-[17px] leading-snug font-semibold tracking-[0.01em] text-white",
        className
      )}
    >
      {children}
    </h2>
  )
}

function FooterLinkColumn({ group }: { group: FooterLinkGroup }) {
  return (
    <div
      id="contact-information"
      className="min-w-0 scroll-mt-24 lg:px-3 xl:px-5"
    >
      <FooterHeading>{group.title}</FooterHeading>
      <ul className="mt-2.5 space-y-0.5 sm:mt-5 sm:space-y-3">
        {group.links.map((link) => (
          <li key={`${group.id}-${link.href}`}>
            <Link href={link.href} className={footerLinkClassName}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ContactRow({ detail }: { detail: ContactDetail }) {
  const Icon = contactIcons[detail.id]

  return (
    <li className="flex items-start gap-2.5">
      <Icon
        aria-hidden="true"
        strokeWidth={1.9}
        className="mt-0.5 size-[17px] shrink-0 text-brand-cream/75"
      />
      <span className="min-w-0 text-sm leading-relaxed text-brand-cream/90 [overflow-wrap:anywhere]">
        <span className="sr-only">{detail.label}: </span>
        {detail.href ? (
          <a
            href={detail.href}
            className="inline-block rounded-sm py-1.5 transition-colors duration-200 hover:text-brand-terracotta-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream sm:py-0"
          >
            {detail.value}
          </a>
        ) : (
          detail.value
        )}
      </span>
    </li>
  )
}

/**
 * Public site footer: forest-green surface, five columns on desktop with thin
 * vertical separators, a 2-column tablet grid and a stacked mobile layout.
 * Server component — only the newsletter form is interactive.
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand-green text-brand-cream">
      <Container className="py-12 lg:py-14 xl:py-16">
        <div
          className={cn(
            "grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 sm:gap-y-10",
            // Five columns from `lg` up with thin vertical separators. The
            // column ratios are tuned so the longest label, heading, email
            // address and newsletter row all fit on one line without wrapping.
            "lg:grid-cols-[1.197fr_0.869fr_0.921fr_1.262fr_1.432fr] lg:gap-x-0 lg:gap-y-0 lg:divide-x lg:divide-white/12",
            "xl:grid-cols-[1.16fr_0.86fr_0.92fr_1.14fr_1.60fr]"
          )}
        >
          {/* Column 1 — Brand */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-1 lg:pr-3 xl:pr-6">
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-brand-cream/80">
              {siteConfig.tagline}
            </p>

            <ul
              aria-label={`${siteConfig.name} on social media`}
              className="mt-5 flex flex-nowrap items-center"
            >
              {socialLinks.map((social) => (
                <li key={social.icon}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${siteConfig.name} on ${social.label} (opens in a new tab)`}
                    className="inline-flex size-9 items-center justify-center rounded-full text-brand-cream transition-colors duration-200 hover:bg-white/10 hover:text-brand-terracotta-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream"
                  >
                    <SocialIcon name={social.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Columns 2 & 3 — Quick Links / Our Services */}
          {footerLinkGroups.map((group) => (
            <FooterLinkColumn key={group.id} group={group} />
          ))}

          {/* Column 4 — Contact Information */}
          <div className="min-w-0 lg:px-3 xl:px-5">
            <FooterHeading>{footerContent.contactTitle}</FooterHeading>
            <ul className="mt-3 space-y-1 sm:mt-5 sm:space-y-3">
              {contactDetails.map((detail) => (
                <ContactRow key={detail.id} detail={detail} />
              ))}
            </ul>
          </div>

          {/* Column 5 — Newsletter (slightly tighter inset to fit the form row) */}
          <div className="min-w-0 lg:pl-3 xl:pl-6">
            <FooterHeading>{footerContent.newsletterTitle}</FooterHeading>
            <p className="mt-4 text-sm leading-relaxed text-brand-cream/80">
              {footerContent.newsletterDescription}
            </p>
            <NewsletterForm className="mt-5" />
          </div>
        </div>
      </Container>

      {/* Bottom bar */}
      <div className="border-t border-white/10 bg-brand-green-dark">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-center text-xs text-brand-cream/75 sm:flex-row sm:text-left sm:text-[13px]">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {footerLegalLinks.map((link, index) => (
              <li key={link.href} className="flex items-center gap-3">
                {index > 0 && (
                  <span aria-hidden="true" className="text-brand-cream/35">
                    |
                  </span>
                )}
                <Link
                  href={link.href}
                  className="inline-flex items-center rounded-sm py-1 transition-colors duration-200 hover:text-brand-terracotta-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream sm:py-0"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  )
}
