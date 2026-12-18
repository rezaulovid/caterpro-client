import Link from "next/link"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const actionLinkVariants = cva(
  "group/cta inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold tracking-[0.01em] whitespace-nowrap outline-none transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-px motion-reduce:transition-none",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-green text-white shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)] hover:bg-brand-green-dark focus-visible:outline-brand-green",
        outline:
          "border border-brand-green/35 bg-transparent text-brand-green hover:border-brand-green hover:bg-brand-green/5 focus-visible:outline-brand-green",
        terracotta:
          "bg-brand-terracotta text-white shadow-[0_14px_28px_-14px_rgba(217,119,69,0.9)] hover:bg-brand-terracotta-dark focus-visible:outline-brand-cream",
      },
      size: {
        sm: "h-10 px-4 text-[13px]",
        md: "h-11 px-6",
        lg: "h-12 px-7 text-[15px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export type ActionLinkProps = ComponentProps<typeof Link> &
  VariantProps<typeof actionLinkVariants>

/**
 * Brand-styled call-to-action link (pill shape, forest green / outline /
 * terracotta). Used for every primary navigation action on the homepage.
 */
export function ActionLink({
  className,
  variant,
  size,
  ...props
}: ActionLinkProps) {
  return (
    <Link
      className={cn(actionLinkVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { actionLinkVariants }
