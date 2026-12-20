import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const adminButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-4 focus-visible:ring-admin-forest/20 disabled:pointer-events-none disabled:opacity-55 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-admin-forest text-admin-ivory shadow-[0_10px_24px_-14px_rgba(6,78,59,0.9)] hover:bg-admin-forest-dark active:bg-admin-forest-deep",
        secondary:
          "border border-admin-line bg-admin-ivory text-admin-ink hover:bg-admin-cream active:bg-admin-cream/70",
        ghost:
          "text-admin-muted hover:bg-admin-cream hover:text-admin-ink active:bg-admin-cream/70",
        orange:
          "bg-admin-orange text-white shadow-[0_10px_24px_-14px_rgba(217,119,54,0.9)] hover:bg-admin-orange-dark",
        danger:
          "bg-admin-danger text-white shadow-[0_10px_24px_-14px_rgba(220,76,76,0.75)] hover:bg-[#c53f3f]",
        "danger-soft":
          "bg-[#fdeceb] text-[#b33838] hover:bg-[#fadcd9]",
        "success-soft":
          "bg-[#e6f4ec] text-[#116b44] hover:bg-[#d5ecde]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "size-10",
        "icon-sm": "size-8 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export interface AdminButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof adminButtonVariants> {
  loading?: boolean
}

/** Admin-styled button built on a native button for maximum flexibility. */
export function AdminButton({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  type = "button",
  ...props
}: AdminButtonProps) {
  return (
    <button
      type={type}
      className={cn(adminButtonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : null}
      {children}
    </button>
  )
}

export { adminButtonVariants }
