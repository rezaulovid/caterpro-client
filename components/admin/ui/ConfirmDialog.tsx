"use client"

import { AlertTriangle, HelpCircle } from "lucide-react"

import { cn } from "@/lib/utils"

import { AdminButton } from "./Button"
import { Modal } from "./Modal"

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "default" | "danger" | "success"
  pending?: boolean
  onConfirm: () => void
}

/** Confirmation prompt for destructive or consequential admin actions. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  pending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const isDanger = tone === "danger"
  const Icon = isDanger ? AlertTriangle : HelpCircle

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
      title={title}
      size="sm"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </AdminButton>
          <AdminButton
            variant={
              tone === "danger"
                ? "danger"
                : tone === "success"
                  ? "primary"
                  : "primary"
            }
            loading={pending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AdminButton>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
            isDanger
              ? "bg-[#fdeceb] text-admin-danger"
              : "bg-admin-forest-soft text-admin-forest"
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <p className="pt-1.5 text-sm leading-relaxed text-admin-muted">
          {description}
        </p>
      </div>
    </Modal>
  )
}
