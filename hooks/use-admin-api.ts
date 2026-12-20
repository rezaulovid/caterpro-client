"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { adminFetch, adminRequest, getErrorMessage } from "@/lib/admin-api"

export interface AdminQueryResult<T> {
  data: T | null
  error: string | null
  isLoading: boolean
  /** Re-runs the request (also used after mutations). */
  refresh: () => void
  /** Locally patch cached data without a network round-trip. */
  setData: (updater: T | ((previous: T | null) => T | null)) => void
}

interface QueryState<T> {
  /** Path activation that produced this state. */
  activation: { path: string | null } | null
  /** Refresh counter that produced this state. */
  nonce: number
  data: T | null
  error: string | null
}

/**
 * Minimal GET hook for the admin service. Requests are keyed by their proxy
 * path, aborted when the path changes or the component unmounts, and stale
 * data is hidden as soon as the path changes so pagination/filter changes
 * never show the wrong page. A refresh of the same query keeps the current
 * data visible while the new request is in flight. Passing `null` disables
 * the query.
 */
export function useAdminQuery<T>(
  path: string | null,
  options: { raw?: boolean } = {}
): AdminQueryResult<T> {
  const raw = options.raw === true
  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<QueryState<T>>({
    activation: null,
    nonce: 0,
    data: null,
    error: null,
  })
  // A fresh identity for every distinct path. Disabling a query (`null`) and
  // enabling it again therefore starts from a clean loading state instead of
  // reusing data from before it was disabled.
  const activation = useMemo(() => ({ path }), [path])

  const refresh = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()
    const request: Promise<T> = raw
      ? adminRequest<T>(path, { signal: controller.signal }).then(
          (envelope) => envelope as unknown as T
        )
      : adminFetch<T>(path, { signal: controller.signal })

    request
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ activation, nonce, data, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof DOMException && error.name === "AbortError") return
        setState({
          activation,
          nonce,
          data: null,
          error: getErrorMessage(error),
        })
      })

    return () => controller.abort()
  }, [path, activation, nonce, raw])

  const setData = useCallback(
    (updater: T | ((previous: T | null) => T | null)) => {
      setState((previous) => ({
        ...previous,
        data:
          typeof updater === "function"
            ? (updater as (current: T | null) => T | null)(previous.data)
            : updater,
      }))
    },
    []
  )

  const settled =
    path !== null && state.activation === activation && state.nonce === nonce
  // Same query, newer refresh counter: keep the last data visible while the
  // refreshed request is in flight.
  const refreshing =
    path !== null && state.activation === activation && state.nonce !== nonce
  const hasData = settled || refreshing

  return {
    data: path !== null && hasData ? state.data : null,
    error: settled ? state.error : null,
    isLoading: path !== null && !settled,
    refresh,
    setData,
  }
}

/** Debounces rapidly changing values such as search inputs. */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}

/**
 * Tracks an element's content width with ResizeObserver so SVG charts can be
 * rendered at exact pixel dimensions (crisp text, no viewBox stretching).
 */
export function useElementWidth<T extends HTMLElement>(): [
  React.RefObject<T | null>,
  number,
] {
  const ref = useRef<T | null>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      const next = Math.round(element.getBoundingClientRect().width)
      setWidth((current) => (current === next ? current : next))
    }

    update()

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update)
      return () => window.removeEventListener("resize", update)
    }

    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, width]
}

/** Provides a stable async action state for mutations (approve, delete, …). */
export function useAdminAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setPending(true)
    setError(null)
    try {
      return await action()
    } catch (caught) {
      setError(getErrorMessage(caught))
      return null
    } finally {
      setPending(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { pending, error, run, clearError }
}
