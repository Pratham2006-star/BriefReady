"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { NAV_ITEMS } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, router, user]);

  if (!ready || !user) return <div className="loading-screen">BriefReady</div>;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-main">
          <Link href="/dashboard" className="brand"><span className="brand-mark">B</span> BriefReady</Link>
          <nav className="topbar-nav" aria-label="Main navigation">
            {NAV_ITEMS.map(item => (
              <Link key={item.href} href={item.href} className={cx("nav-link", path.startsWith(item.href) && "active")}>
                <span aria-hidden="true">{item.icon}</span>{item.label}
              </Link>
            ))}
          </nav>
          <div className="topbar-account">
            <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy"><b>{user.name}</b><small className={logoutError ? "form-error" : undefined} role={logoutError ? "alert" : undefined}>{logoutError || user.email}</small></span>
            <button className="icon-button" aria-label="Log out" onClick={async () => {
              setLogoutError("");
              try {
                await logout();
                router.replace("/login");
              } catch (caught) {
                setLogoutError(caught instanceof Error ? caught.message : "Could not log out.");
              }
            }}>↗</button>
          </div>
        </div>
      </header>
      <main className="workspace">{children}</main>
    </div>
  );
}
