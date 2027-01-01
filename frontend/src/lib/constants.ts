export const APP_NAME = "BriefReady";
export const ANALYSIS_COST = 10;
export const COMPLETE_REQUEST_COST = 15;
export const TOKEN_PACKS = [
  { id: "starter_50", tokens: 50, price: 199 },
  { id: "pro_200", tokens: 200, price: 699 },
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: "⌂" },
  { href: "/projects", label: "Projects", icon: "▦" },
  { href: "/history", label: "Analysis history", icon: "◷" },
  { href: "/wallet", label: "Token wallet", icon: "◈" },
  { href: "/settings", label: "Settings", icon: "⚙" },
] as const;
