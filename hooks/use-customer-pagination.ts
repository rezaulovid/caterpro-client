"use client"

import { useCallback, useState } from "react"

/**
 * Page state for filtered customer lists that resets to page 1 whenever the
 * active filters change — without a reset effect. The current page is derived
 * from the filter key that produced it, so a new filter key immediately reads
 * as page 1 and the next page click is stored against the new key.
 */
export function useCustomerPagination(filterKey: string) {
  const [state, setState] = useState<{ key: string; page: number }>({
    key: filterKey,
    page: 1,
  })

  const page = state.key === filterKey ? state.page : 1

  const setPage = useCallback(
    (nextPage: number) => {
      setState({ key: filterKey, page: Math.max(1, Math.floor(nextPage)) })
    },
    [filterKey]
  )

  return [page, setPage] as const
}
