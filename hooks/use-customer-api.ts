"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import {
  customerFetch,
  customerRequest,
  getCustomerErrorMessage,
} from "@/lib/customer-api"

export interface CustomerQueryResult<T> {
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
 * Minimal GET hook for the customer service. Requests are keyed by their proxy
 * path, aborted when the path changes or the component unmounts, and stale
 * data is hidden as soon as the path changes so pagination/filter changes
 * never show the wrong page. A refresh of the same query keeps the current
 * data visible while the new request is in flight. Passing `null` disables
 * the query.
 */
export function useCustomerQuery<T>(
  path: string | null,
  options: { raw?: boolean } = {}
): CustomerQueryResult<T> {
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
      ? customerRequest<T>(path, { signal: controller.signal }).then(
          (envelope) => envelope as unknown as T
        )
      : customerFetch<T>(path, { signal: controller.signal })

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
          error: getCustomerErrorMessage(error),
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

/** Provides a stable async action state for customer mutations. */
export function useCustomerAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setPending(true)
    setError(null)
    try {
      return await action()
    } catch (caught) {
      setError(getCustomerErrorMessage(caught))
      return null
    } finally {
      setPending(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { pending, error, run, clearError }
}
