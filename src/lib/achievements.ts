/**
 * Achievements ("Feats"). Each is defined by a target over a plain stats
 * object, so evaluation is pure and testable. The UI derives the stats from
 * live state and passes them in.
 */

export interface AchievementStats {
  questsCompleted: number;
  totalXp: number;
  level: number;
  goalsCreated: number;
  bestHabitStreak: number;
  bossesDefeated: number;
  shadowsUnlocked: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  target: number;
  value: (s: AchievementStats) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_blood", name: "First Blood", description: "Complete your first quest", icon: "⚔", target: 1, value: (s) => s.questsCompleted },
  { id: "relentless", name: "Relentless", description: "Complete 10 quests", icon: "🗡", target: 10, value: (s) => s.questsCompleted },
  { id: "disciplined", name: "Disciplined", description: "Complete 30 quests", icon: "🛡", target: 30, value: (s) => s.questsCompleted },
  { id: "centurion", name: "Centurion", description: "Earn 1,000 total XP", icon: "✦", target: 1000, value: (s) => s.totalXp },
  { id: "ascendant", name: "Ascendant", description: "Reach level 5 (Rank D)", icon: "▲", target: 5, value: (s) => s.level },
  { id: "elite", name: "Elite", description: "Reach level 10 (Rank C)", icon: "◆", target: 10, value: (s) => s.level },
  { id: "architect_of_fate", name: "Architect of Fate", description: "Set 3 goals", icon: "⌖", target: 3, value: (s) => s.goalsCreated },
  { id: "unbroken", name: "Unbroken", description: "Reach a 7-day habit streak", icon: "🔥", target: 7, value: (s) => s.bestHabitStreak },
  { id: "boss_slayer", name: "Boss Slayer", description: "Defeat a Boss Battle", icon: "☠", target: 1, value: (s) => s.bossesDefeated },
  { id: "commander", name: "Commander", description: "Unlock 3 Shadows", icon: "♛", target: 3, value: (s) => s.shadowsUnlocked },
];

export interface AchievementStatus {
  def: AchievementDef;
  current: number;
  progress: number; // 0..1
  unlocked: boolean;
}

export function evaluateAchievements(stats: AchievementStats): AchievementStatus[] {
  return ACHIEVEMENTS.map((def) => {
    const current = def.value(stats);
    return {
      def,
      current,
      progress: Math.max(0, Math.min(1, current / def.target)),
      unlocked: current >= def.target,
    };
  });
}

export function unlockedAchievementCount(stats: AchievementStats): number {
  return evaluateAchievements(stats).filter((a) => a.unlocked).length;
}
