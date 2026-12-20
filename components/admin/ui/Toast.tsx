"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"
import { CheckCircle2, Info, X, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"

type ToastVariant = "success" | "error" | "info"

interface ToastInput {
  title: string
  description?: string
  variant?: ToastVariant
}

interface ToastItem extends ToastInput {
  id: number
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (input: ToastInput) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const AUTO_DISMISS_MS = 4500

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "border-[#bfe3cf] bg-[#f2fbf6] text-[#116b44]",
  error: "border-[#f3c4c2] bg-[#fff6f5] text-[#b33838]",
  info: "border-[#c5d9ea] bg-[#f4f9fd] text-[#2d5f8a]",
}

const VARIANT_ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
} as const

/** Lightweight toast queue shared by every admin view. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = nextId.current
      nextId.current += 1
      const item: ToastItem = {
        id,
        title: input.title,
        description: input.description,
        variant: input.variant ?? "info",
      }
      setItems((current) => [...current.slice(-3), item])
      window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS)
    },
    [dismiss]
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
      >
        {items.map((item) => {
          const Icon = VARIANT_ICONS[item.variant]
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                "admin-fade-in pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-admin-pop",
                VARIANT_STYLES[item.variant]
              )}
            >
              <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-admin-ink">
                  {item.title}
                </p>
                {item.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed break-words text-admin-muted">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(item.id)}
                className="-mt-0.5 -mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-admin-muted transition-colors hover:bg-white/70 hover:text-admin-ink"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

/** Access the toast queue. Must be used under `ToastProvider`. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}
