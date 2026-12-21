"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { getErrorMessage, managerFetch, managerRequest } from "@/lib/manager-api"

export interface ManagerQueryResult<T> {
  data: T | null
  error: string | null
  isLoading: boolean
  /** Re-runs the request (also used after mutations). */
  refresh: () => void
  /** Locally patch cached data without a network round-trip. */
  setData: (updater: T | ((previous: T | null) => T | null)) => void
}

interface QueryState<T> {
  activation: { path: string | null } | null
  nonce: number
  data: T | null
  error: string | null
}

/**
 * GET hook for the manager service. Mirrors `useAdminQuery`: requests are
 * keyed by proxy path, aborted on change/unmount, stale data is hidden while a
 * new path loads, and refreshes keep current data visible. Passing `null`
 * disables the query.
 */
export function useManagerQuery<T>(
  path: string | null,
  options: { raw?: boolean } = {}
): ManagerQueryResult<T> {
  const raw = options.raw === true
  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<QueryState<T>>({
    activation: null,
    nonce: 0,
    data: null,
    error: null,
  })
  const activation = useMemo(() => ({ path }), [path])

  const refresh = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()
    const request: Promise<T> = raw
      ? managerRequest<T>(path, { signal: controller.signal }).then(
          (envelope) => envelope as unknown as T
        )
      : managerFetch<T>(path, { signal: controller.signal })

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

/** Notifies the shell/sidebar that the pending request count may have changed. */
export const MANAGER_BOOKINGS_CHANGED_EVENT =
  "caterpro:manager-bookings-changed"

export function notifyManagerBookingsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MANAGER_BOOKINGS_CHANGED_EVENT))
  }
}

export {
  useAdminAction as useManagerAction,
  useDebouncedValue,
  useElementWidth,
} from "@/hooks/use-admin-api"
