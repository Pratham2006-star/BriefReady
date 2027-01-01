"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/use-auth";

export default function SettingsPage() {
  const { user } = useAuth();
  return <AppShell><div className="page-container narrow"><header className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="subtle">Your account details for this workspace.</p></div></header><Card className="settings-card"><span className="avatar large">{user?.name.slice(0, 1).toUpperCase()}</span><div><span className="eyebrow">DISPLAY NAME</span><p>{user?.name}</p></div><div><span className="eyebrow">EMAIL ADDRESS</span><p>{user?.email}</p></div><p className="subtle">Your account details are provided by the BriefReady backend.</p></Card></div></AppShell>;
}
