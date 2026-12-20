"use client"

import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

export type ModalSize = "sm" | "md" | "lg" | "xl"

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
}

export interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  size?: ModalSize
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
  bodyClassName?: string
}

/**
 * Accessible modal dialog built on Base UI (focus trap, Escape to close,
 * scroll locking and ARIA wiring come from the primitive). Styled for the
 * admin design system with a fixed header, scrollable body and sticky footer.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  children,
  footer,
  className,
  bodyClassName,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-admin-ink/45 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.25rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-pop outline-none transition-[opacity,transform] duration-200 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
            SIZE_CLASSES[size],
            className
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-admin-line px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <Dialog.Title className="font-display text-xl leading-snug font-semibold text-admin-ink">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-sm leading-relaxed text-admin-muted">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              aria-label="Close dialog"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-4" />
            </Dialog.Close>
          </div>

          <div
            className={cn(
              "admin-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-6",
              bodyClassName
            )}
          >
            {children}
          </div>

          {footer ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-admin-line bg-admin-cream/50 px-5 py-3.5 sm:px-6">
              {footer}
            </div>
          ) : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
