"use client"

import { useEffect, type RefObject } from "react"

/** Calls `onOutside` when a pointer press lands outside the referenced element. */
export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  onOutside: () => void,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return

    const handlePointer = (event: MouseEvent | TouchEvent) => {
      const element = ref.current
      if (!element) return
      if (event.target instanceof Node && element.contains(event.target)) return
      onOutside()
    }

    document.addEventListener("mousedown", handlePointer)
    document.addEventListener("touchstart", handlePointer)
    return () => {
      document.removeEventListener("mousedown", handlePointer)
      document.removeEventListener("touchstart", handlePointer)
    }
  }, [ref, onOutside, enabled])
}
