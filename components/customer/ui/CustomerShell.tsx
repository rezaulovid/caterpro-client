"use client"

import { useState, useSyncExternalStore } from "react"

import { ToastProvider } from "@/components/admin/ui/Toast"
import { customerBrand } from "@/constants/customer"
import type { CustomerSessionUser } from "@/types/customer"

import { CustomerHeader } from "./CustomerHeader"
import { CustomerMobileDrawer } from "./CustomerMobileDrawer"
import { CustomerSidebar } from "./CustomerSidebar"
import { CustomerUserProvider } from "./CustomerUserContext"

const SIDEBAR_STORAGE_KEY = "caterpro.customer.sidebar"
const SIDEBAR_CHANGE_EVENT = "caterpro:customer-sidebar-change"

type SidebarPreference = "collapsed" | "expanded"

/** Fallback when localStorage is blocked (private mode, strict privacy). */
let memoryPreference: SidebarPreference = "expanded"

function readSidebarPreference(): SidebarPreference {
  try {
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY)
    if (stored === "collapsed" || stored === "expanded") return stored
  } catch {
    // Storage unavailable; use the in-memory preference for this page.
  }
  return memoryPreference
}

function getServerSidebarPreference(): SidebarPreference {
  return "expanded"
}

function subscribeSidebarPreference(onChange: () => void): () => void {
  window.addEventListener("storage", onChange)
  window.addEventListener(SIDEBAR_CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, onChange)
  }
}

export interface CustomerShellProps {
  user: CustomerSessionUser
  children: React.ReactNode
}

/**
 * Client frame for the customer dashboard: collapsible forest-green sidebar,
 * sticky header and main content column. The collapse preference is stored in
 * localStorage through an external store so server and client markup match on
 * hydration. Every customer screen shares the toast provider.
 */
export function CustomerShell({ user, children }: CustomerShellProps) {
  const preference = useSyncExternalStore(
    subscribeSidebarPreference,
    readSidebarPreference,
    getServerSidebarPreference
  )
  const collapsed = preference === "collapsed"
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleCollapsed = () => {
    const next: SidebarPreference = collapsed ? "expanded" : "collapsed"
    memoryPreference = next
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next)
    } catch {
      // Ignore persistence failures; the in-memory fallback still updates.
    }
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT))
  }

  return (
    <ToastProvider>
      <CustomerUserProvider user={user}>
        <div className="min-h-dvh bg-admin-surface text-admin-ink">
          <div className="flex min-h-dvh">
            <CustomerSidebar
              collapsed={collapsed}
              onToggleCollapse={toggleCollapsed}
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <CustomerHeader
                user={user}
                onOpenMobile={() => setMobileOpen(true)}
              />
              <main className="flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
                <div className="admin-fade-in mx-auto w-full max-w-[1560px]">
                  {children}
                </div>
              </main>
              <footer className="px-4 pb-6 text-center text-[11px] text-admin-muted sm:px-6 lg:px-8">
                <div className="mx-auto flex w-full max-w-[1560px] flex-col items-center justify-between gap-1.5 border-t border-admin-line/80 pt-4 sm:flex-row">
                  <span>{customerBrand.copyright}</span>
                  <span className="text-admin-muted/80">
                    {customerBrand.tagline}
                  </span>
                </div>
              </footer>
            </div>
          </div>

          <CustomerMobileDrawer
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
          />
        </div>
      </CustomerUserProvider>
    </ToastProvider>
  )
}
