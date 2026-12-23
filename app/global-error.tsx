"use client"

import Link from "next/link"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  console.error("CaterPro global error", error)

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Inter, Arial, sans-serif", background: "#f6f0e5", color: "#24352f" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem" }}>
          <section style={{ width: "min(560px, 100%)", boxSizing: "border-box", borderRadius: "24px", background: "#ffffff", border: "1px solid #e8e3d9", padding: "40px", textAlign: "center" }}>
            <h1 style={{ margin: 0, color: "#173f35", fontSize: "32px" }}>CaterPro is temporarily unavailable</h1>
            <p style={{ lineHeight: 1.7, color: "#64746b" }}>Please retry. If the problem continues, return to the homepage.</p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
              <button type="button" onClick={reset} style={{ border: 0, borderRadius: "999px", background: "#173f35", color: "#ffffff", padding: "12px 20px", fontWeight: 700, cursor: "pointer" }}>Try again</button>
              <Link href="/" style={{ borderRadius: "999px", border: "1px solid #e8e3d9", color: "#173f35", padding: "12px 20px", fontWeight: 700, textDecoration: "none" }}>Homepage</Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  )
}
