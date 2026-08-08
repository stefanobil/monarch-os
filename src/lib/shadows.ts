import type { AttributeKey } from "@/types";
import { levelForXp } from "./xp";

/**
 * The Shadow Army. Each Shadow is an original, themed avatar of a capability
 * you've built. Shadows are unlocked purely by how far you've leveled the
 * matching attribute — so they reflect real, accumulated progress rather than
 * a separate points economy. (Original identities — no third-party IP.)
 */
export interface ShadowDef {
  id: string;
  name: string;
  title: string;
  attribute: AttributeKey;
  minLevel: number;
  icon: string;
}

export const SHADOWS: ShadowDef[] = [
  { id: "vanguard", name: "The Vanguard", title: "Body I", attribute: "body", minLevel: 5, icon: "🜲" },
  { id: "titan", name: "The Titan", title: "Body II", attribute: "body", minLevel: 15, icon: "⛰" },
  { id: "sage", name: "The Sage", title: "Mind I", attribute: "mind", minLevel: 5, icon: "✶" },
  { id: "oracle", name: "The Oracle", title: "Mind II", attribute: "mind", minLevel: 15, icon: "◉" },
  { id: "broker", name: "The Broker", title: "Wealth I", attribute: "wealth", minLevel: 5, icon: "◈" },
  { id: "magnate", name: "The Magnate", title: "Wealth II", attribute: "wealth", minLevel: 15, icon: "♜" },
  { id: "artisan", name: "The Artisan", title: "Creation I", attribute: "creation", minLevel: 5, icon: "✧" },
  { id: "architect", name: "The Architect", title: "Creation II", attribute: "creation", minLevel: 15, icon: "⌬" },
  { id: "sentinel", name: "The Sentinel", title: "Discipline I", attribute: "discipline", minLevel: 5, icon: "◆" },
  { id: "warden", name: "The Warden", title: "Discipline II", attribute: "discipline", minLevel: 15, icon: "⬢" },
  { id: "envoy", name: "The Envoy", title: "Aura I", attribute: "aura", minLevel: 5, icon: "❖" },
  { id: "sovereign", name: "The Sovereign", title: "Aura II", attribute: "aura", minLevel: 15, icon: "♛" },
];

export interface ShadowStatus {
  def: ShadowDef;
  unlocked: boolean;
  currentLevel: number;
}

/** Resolve every Shadow's unlock state from the current attribute XP map. */
export function computeShadows(attributes: Record<AttributeKey, number>): ShadowStatus[] {
  return SHADOWS.map((def) => {
    const currentLevel = levelForXp(attributes[def.attribute] ?? 0);
    return { def, currentLevel, unlocked: currentLevel >= def.minLevel };
  });
}

export function unlockedShadowCount(attributes: Record<AttributeKey, number>): number {
  return computeShadows(attributes).filter((s) => s.unlocked).length;
}
