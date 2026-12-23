export function redirectExpiredSession(): void {
  if (typeof window === "undefined") return
  if (window.location.pathname !== "/login") {
    window.location.replace("/login?reason=session-expired")
  }
}
