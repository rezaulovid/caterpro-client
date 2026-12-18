/**
 * Layout for authentication pages (login, registration, password recovery).
 * These pages are standalone split-screen experiences, so they live outside the
 * `(public)` route group and never inherit the marketing Navbar or Footer.
 */
export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="min-h-svh bg-brand-cream font-sans text-brand-ink">
      {children}
    </div>
  )
}
