"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { useWallet } from "@/hooks/use-wallet";
import { ANALYSIS_COST, TOKEN_PACKS } from "@/lib/constants";
import { TokenPackCard } from "@/components/wallet/TokenPackCard";
import { useState } from "react";

export default function WalletPage() {
  const { user, buy } = useWallet();
  const [pendingPack, setPendingPack] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function purchase(packId: string) {
    setPendingPack(packId);
    setError("");
    try {
      await buy(packId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not complete the payment.");
    } finally {
      setPendingPack(null);
    }
  }

  return <AppShell><div className="page-container narrow"><header className="page-heading"><div><p className="eyebrow">TOKENS</p><h1>Your wallet</h1><p className="subtle">Use tokens to turn client requests into clearer briefs.</p></div></header>
    <Card className="wallet-balance"><div><span className="eyebrow">AVAILABLE BALANCE</span><p><b>{user?.tokens ?? 0}</b> tokens</p><small>Each analysis uses {ANALYSIS_COST} tokens.</small></div><span className="wallet-symbol">◈</span></Card>
    <section className="section-block"><div className="section-heading"><div><h2>Choose a token pack</h2><p className="subtle">Razorpay test-mode checkout.</p></div></div>{error && <p className="form-error" role="alert">{error}</p>}<div className="pack-grid">{TOKEN_PACKS.map(pack => <TokenPackCard key={pack.id} pack={pack} busy={pendingPack !== null} onBuy={() => void purchase(pack.id)} />)}</div></section>
    <Link href="/projects" className="back-link">← Back to your projects</Link>
  </div></AppShell>;
}
