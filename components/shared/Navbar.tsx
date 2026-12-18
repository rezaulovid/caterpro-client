import { Container } from "@/components/shared/Container"
import { DesktopNavigation } from "@/components/shared/DesktopNavigation"
import { Logo } from "@/components/shared/Logo"
import { MobileNavigation } from "@/components/shared/MobileNavigation"
import { NavbarAuth } from "@/components/shared/NavbarAuth"
import { SearchTrigger } from "@/components/shared/SearchTrigger"
import { mainNavItems } from "@/constants/navigation"

/**
 * Public site header: logo on the left, primary navigation centred and
 * search + authentication actions on the right. Server component — only the
 * interactive pieces (nav links, search, auth, mobile menu) ship as client
 * components.
 */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-border/70 bg-white">
      <Container className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-x-3 sm:gap-x-6">
        <div className="flex items-center justify-start">
          <Logo />
        </div>

        <DesktopNavigation
          items={mainNavItems}
          className="justify-self-center"
        />

        <div className="flex items-center justify-end gap-0.5 sm:gap-2">
          <SearchTrigger />
          <NavbarAuth className="hidden lg:flex" />
          <MobileNavigation items={mainNavItems} />
        </div>
      </Container>
    </header>
  )
}
