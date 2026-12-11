import { HandCoins } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The 0% platform-cut notice. CarSUComits never holds or takes money: the two students settle
 * the fare peer to peer. `children` adds context for the page it sits on.
 */
export function ZeroFeeNote({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <p role="note" className={cn("flex gap-3 rounded-2xl border border-info-200 bg-info-50 p-4 text-sm text-info-800", className)}>
      <HandCoins aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
      <span>
        <span className="font-semibold">0% platform cut.</span> CarSUComits doesn&apos;t handle payments or take a fee. You and the
        other student settle the fare directly, peer to peer.{children ? <> {children}</> : null}
      </span>
    </p>
  );
}
