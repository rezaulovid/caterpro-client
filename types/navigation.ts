/** A labelled internal link. */
export interface NavLink {
  label: string
  href: string
}

/** A top-level navigation entry. `children` turns the entry into a dropdown. */
export interface NavItem extends NavLink {
  children?: NavLink[]
}

/** Icon keys supported by the account dropdown. */
export type AccountIconName = "dashboard" | "profile"

/** A link inside the signed-in account menu. */
export interface AccountNavItem extends NavLink {
  icon: AccountIconName
}

/** A titled group of links rendered as a footer column. */
export interface FooterLinkGroup {
  id: string
  title: string
  links: NavLink[]
}

/** Icon keys supported by the footer social links. */
export type SocialIconName =
  | "facebook"
  | "instagram"
  | "x"
  | "youtube"
  | "linkedin"

/** A social media profile link. */
export interface SocialLink {
  label: string
  href: string
  icon: SocialIconName
}

/** A row in the footer contact column. `href` makes the value actionable. */
export interface ContactDetail {
  id: "email" | "phone" | "address" | "hours"
  label: string
  value: string
  href?: string
  isPlaceholder: boolean
}
