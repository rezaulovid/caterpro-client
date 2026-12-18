export { cn } from "cn"

/** Returns true when an image URL points at a remote host. */
export function isRemoteImage(src: string): boolean {
  return /^https?:\/\//i.test(src)
}

/** Formats a BDT amount with the taka symbol and thousands separators. */
export function formatBDT(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0
  return `৳${safeAmount.toLocaleString("en-US")}`
}
