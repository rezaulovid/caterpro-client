"use client"

import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { CustomerSidebarPanel } from "./CustomerSidebar"

export interface CustomerMobileDrawerProps {
  open: boolean
  onClose: () => void
}

/**
 * Off-canvas customer navigation for phones and tablets. Built on Base UI
 * Dialog so focus trapping, Escape handling and background scroll locking are
 * handled by the primitive.
 */
export function CustomerMobileDrawer({
  open,
  onClose,
}: CustomerMobileDrawerProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-admin-ink/50 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 lg:hidden" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[292px] max-w-[86vw] flex-col bg-admin-forest shadow-admin-pop outline-none transition-transform duration-200 ease-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full lg:hidden">
          <Dialog.Title className="sr-only">Customer navigation</Dialog.Title>
          <Dialog.Description className="sr-only">
            Navigate between CaterPro customer dashboard sections.
          </Dialog.Description>
          <Dialog.Close
            aria-label="Close navigation"
            className="absolute top-5 right-4 z-10 inline-flex size-9 items-center justify-center rounded-full bg-white/10 text-admin-cream transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-admin-orange/80 focus-visible:outline-none"
          >
            <X aria-hidden="true" className="size-4" />
          </Dialog.Close>
          <div className="min-h-0 flex-1 overflow-hidden pt-2">
            <CustomerSidebarPanel variant="mobile" onNavigate={onClose} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
