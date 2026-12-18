import type { ComponentPropsWithoutRef, ElementType } from "react"
import { cn } from "@/lib/utils"

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  /** Render as a different element, e.g. `header`, `footer` or `section`. */
  as?: ElementType
}

/**
 * Shared page container: centres content, caps it at ~1200px and applies the
 * responsive horizontal gutters used by the Navbar, Footer and page sections.
 */
export function Container({
  as: Component = "div",
  className,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-7 xl:px-8",
        className
      )}
      {...props}
    />
  )
}
