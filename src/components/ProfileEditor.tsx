import { useRef, useState } from "react";
import { Sheet } from "./ui";
import { Avatar } from "./Avatar";
import { useStore } from "@/store/useStore";
import { resizeImageFile } from "@/lib/image";

const EMOJI_CHOICES = ["🦁", "🐉", "🦅", "🐺", "⚔️", "👑", "🔥", "🌑", "🧠", "💪", "🚀", "🎯"];

export function ProfileEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile.name);
  const [identity, setIdentity] = useState(profile.identity ?? "");
  const [height, setHeight] = useState(profile.heightCm?.toString() ?? "");
  const [weight, setWeight] = useState(profile.weightKg?.toString() ?? "");
  const [target, setTarget] = useState(profile.targetWeightKg?.toString() ?? "");
  const [busy, setBusy] = useState(false);

  const num = (v: string) => {
    const n = Number(v);
    return v.trim() && Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const onPickFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await resizeImageFile(file);
      updateProfile({ avatarImage: dataUrl });
    } catch {
      /* ignore unreadable image */
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    updateProfile({
      name: name.trim() || "Monarch",
      identity: identity.trim() || undefined,
      heightCm: num(height),
      weightKg: num(weight),
      targetWeightKg: num(target),
    });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Edit profile">
      <div className="space-y-5">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <Avatar profile={profile} size={64} />
          <div className="flex flex-1 flex-col gap-1.5">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="btn-ghost text-xs"
            >
              {busy ? "Processing…" : profile.avatarImage ? "Change photo" : "Upload photo"}
            </button>
            {(profile.avatarImage || profile.avatarEmoji) && (
              <button
                onClick={() => updateProfile({ avatarImage: undefined, avatarEmoji: undefined })}
                className="text-[11px] text-faint hover:text-danger"
              >
                Remove
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onPickFile(e.target.files?.[0])}
          />
        </div>

        {/* Emoji avatars */}
        <div>
          <div className="label mb-2">Or pick an emoji</div>
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_CHOICES.map((e) => (
              <button
                key={e}
                onClick={() => updateProfile({ avatarEmoji: e, avatarImage: undefined })}
                className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-elevated text-lg hover:border-primary/60"
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="label mb-1.5">Name</div>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>

        <div>
          <div className="label mb-1.5">The person I'm becoming</div>
          <textarea
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            placeholder="e.g. A focused, healthy entrepreneur who ships every day."
            rows={2}
            className="input resize-none"
          />
        </div>

        <div>
          <div className="label mb-2">Body metrics (optional)</div>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Height (cm)" value={height} onChange={setHeight} />
            <Field label="Weight (kg)" value={weight} onChange={setWeight} />
            <Field label="Target (kg)" value={target} onChange={setTarget} />
          </div>
        </div>

        <button onClick={save} className="btn-primary w-full">
          Save profile
        </button>
      </div>
    </Sheet>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] text-faint">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
        placeholder="—"
        className="input px-2 py-2 text-center text-sm"
      />
    </label>
  );
}
