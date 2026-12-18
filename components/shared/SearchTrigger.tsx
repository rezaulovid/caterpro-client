"use client"

import { useRef, useState, type FormEvent, type MouseEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Search, X } from "lucide-react"

import {
  getSearchHref,
  routes,
  searchContent,
} from "@/constants/navigation"
import { cn } from "@/lib/utils"

export interface SearchTriggerProps {
  className?: string
}

/**
 * Reusable search entry point for the Navbar.
 *
 * It only handles the query and sends the visitor to the search results route
 * (`/search?q=…`). No results are mocked here — the results page is the single
 * integration point for package search.
 */
export function SearchTrigger({ className }: SearchTriggerProps) {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")

  const openDialog = () => {
    dialogRef.current?.showModal()
    // Focus after the dialog is painted so mobile keyboards open reliably.
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const closeDialog = () => dialogRef.current?.close()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()

    closeDialog()
    router.push(
      trimmed ? getSearchHref(trimmed) : routes.packages
    )
  }

  // Clicks on the native backdrop are dispatched to the <dialog> itself.
  const handleDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      closeDialog()
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={searchContent.triggerLabel}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-brand-ink",
          "transition-colors duration-200 hover:bg-brand-cream hover:text-brand-green",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
          className
        )}
      >
        <Search aria-hidden="true" className="size-[1.15rem]" strokeWidth={2} />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="site-search-title"
        onClose={() => setQuery("")}
        onClick={handleDialogClick}
        className={cn(
          "m-auto w-[calc(100vw-2rem)] max-w-lg rounded-2xl border border-brand-border bg-white p-0",
          "text-brand-ink shadow-[0_30px_70px_-25px_rgba(18,56,47,0.5)]",
          "backdrop:bg-brand-green-dark/60 backdrop:backdrop-blur-[2px]",
          "open:animate-in open:fade-in-0 open:zoom-in-95 open:duration-200",
          "motion-reduce:animate-none"
        )}
      >
        <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
          <h2
            id="site-search-title"
            className="font-display text-lg leading-tight font-bold text-brand-green"
          >
            {searchContent.title}
          </h2>
          <button
            type="button"
            onClick={closeDialog}
            aria-label={searchContent.closeLabel}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-cream hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <X aria-hidden="true" className="size-[18px]" />
          </button>
        </div>

        <form role="search" onSubmit={handleSubmit} className="p-5">
          <label
            htmlFor="site-search-input"
            className="text-xs font-semibold tracking-[0.08em] text-brand-muted uppercase"
          >
            {searchContent.inputLabel}
          </label>
          <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-brand-border bg-brand-cream/40 px-3.5 transition-colors focus-within:border-brand-green focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-green/15">
            <Search
              aria-hidden="true"
              className="size-4 shrink-0 text-brand-muted"
            />
            <input
              ref={inputRef}
              id="site-search-input"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchContent.placeholder}
              autoComplete="off"
              enterKeyHint="search"
              className="h-11 w-full min-w-0 bg-transparent text-base text-brand-ink outline-none placeholder:text-brand-muted sm:text-sm"
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs leading-snug text-brand-muted">
              {searchContent.hint}
            </p>
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-terracotta px-4 text-sm font-semibold whitespace-nowrap text-white shadow-[0_8px_18px_-8px_rgba(217,119,69,0.7)] transition-colors duration-200 hover:bg-brand-terracotta-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green active:translate-y-px"
            >
              {searchContent.submitLabel}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
