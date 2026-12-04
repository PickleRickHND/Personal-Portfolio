export type NavKey = "index" | "work" | "about" | "experience" | "stack" | "contact";

export const NAV_ITEMS: { key: NavKey; href: string }[] = [
  { key: "index", href: "/" },
  { key: "work", href: "/#work" },
  { key: "about", href: "/#about" },
  { key: "experience", href: "/#experience" },
  { key: "stack", href: "/#stack" },
  { key: "contact", href: "/#contact" },
];
