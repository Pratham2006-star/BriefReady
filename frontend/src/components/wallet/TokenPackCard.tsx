import type { TOKEN_PACKS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function TokenPackCard({ pack, onBuy, busy }: { pack: typeof TOKEN_PACKS[number]; onBuy: () => void; busy?: boolean }) {
  return (
    <Card className="pack-card">
      <span className="eyebrow">{pack.id === "pro_200" ? "BEST VALUE" : "STARTER PACK"}</span>
      <h3>{pack.tokens} <small>tokens</small></h3>
      <p>₹{pack.price} <span className="subtle">· test mode</span></p>
      <Button variant={pack.id === "pro_200" ? "primary" : "secondary"} disabled={busy} onClick={onBuy}>{busy ? "Opening checkout…" : "Add tokens"}</Button>
    </Card>
  );
}
