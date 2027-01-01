"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/use-auth";

export default function AdminPage() {
  const { user } = useAuth();
  return <AppShell><div className="page-container narrow"><header className="page-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>Admin tools</h1><p className="subtle">Administrative access is only available to authorised accounts.</p></div></header><Card className="empty-state"><span className="empty-icon">◇</span><h2>{user?.role === "admin" ? "Admin area is not configured" : "Admin access required"}</h2><p>{user?.role === "admin" ? "User management and system-health endpoints are not implemented yet." : "Your account does not have an administrator role."}</p><Link className="button" href="/dashboard">Back to overview</Link></Card></div></AppShell>;
}
