"use client"

import { Search, X } from "lucide-react"

import { cn } from "@/lib/utils"

export interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  className?: string
  inputClassName?: string
}

/** Search field with a leading icon and clear button. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  ariaLabel,
  className,
  inputClassName,
}: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-admin-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className={cn(
          "h-10 w-full rounded-xl border border-admin-line bg-admin-ivory pr-9 pl-9 text-sm text-admin-ink placeholder:text-admin-muted/65 outline-none transition-[border-color,box-shadow] focus:border-admin-forest/45 focus:ring-4 focus:ring-admin-forest/10 [&::-webkit-search-cancel-button]:hidden",
          inputClassName
        )}
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
    </div>
  )
}
