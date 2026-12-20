/** Helpers for reading Next.js server page `searchParams`. */

export type SearchParamsRecord = Record<string, string | string[] | undefined>

/**
 * Returns the first string value for a query parameter. Missing or repeated
 * values resolve to `undefined` / the first entry, so pages never receive an
 * array where a single string is expected.
 */
export function getSearchParam(
  params: SearchParamsRecord | undefined,
  key: string
): string | undefined {
  if (!params) return undefined
  const value = params[key]
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value[0]
  return undefined
}

/** `true` when the named flag is present with a truthy value (`?new=1`). */
export function hasSearchFlag(
  params: SearchParamsRecord | undefined,
  key: string
): boolean {
  const value = getSearchParam(params, key)
  return value === "1" || value === "true"
}
