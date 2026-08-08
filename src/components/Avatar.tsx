import type { Profile } from "@/types";
import { cx } from "@/lib/util";

/** Renders the user's avatar: uploaded photo → emoji → first initial. */
export function Avatar({
  profile,
  size = 44,
  className,
}: {
  profile: Profile;
  size?: number;
  className?: string;
}) {
  const base = cx(
    "grid shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary-deep to-primary font-black text-white shadow-glow-sm",
    className,
  );
  const style = { width: size, height: size, fontSize: size * 0.42 };

  if (profile.avatarImage) {
    return (
      <img
        src={profile.avatarImage}
        alt={`${profile.name}'s avatar`}
        className={cx("shrink-0 rounded-xl object-cover shadow-glow-sm", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  if (profile.avatarEmoji) {
    return (
      <div className={base} style={style} aria-label={`${profile.name}'s avatar`}>
        {profile.avatarEmoji}
      </div>
    );
  }
  return (
    <div className={base} style={style} aria-label={`${profile.name}'s avatar`}>
      {(profile.name.trim()[0] ?? "M").toUpperCase()}
    </div>
  );
}
