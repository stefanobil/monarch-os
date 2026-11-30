import { useRef, useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { validateState, backupFilename } from "@/lib/backup";

/**
 * Export the whole save file and restore it. Works in every environment:
 * a blob download (for a real browser / self-hosted) PLUS a copy-paste text
 * fallback (the artifact viewer sandbox blocks file downloads). Import accepts
 * either a chosen file or pasted JSON.
 */
export function BackupSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [json, setJson] = useState("");
  const [paste, setPaste] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  const snapshot = () => {
    const { profile, goals, quests, habits, habitLogs, bosses, attributes, dailyXpTarget } =
      useStore.getState();
    return JSON.stringify(
      { profile, goals, quests, habits, habitLogs, bosses, attributes, dailyXpTarget },
      null,
      2,
    );
  };

  const openExport = () => {
    setJson(snapshot());
    setStatus(null);
    setExportOpen(true);
  };

  const downloadFile = () => {
    try {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = backupFilename();
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore — the copy fallback still works */
    }
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setStatus({ kind: "ok", msg: "Copied to clipboard ✓" });
    } catch {
      setStatus({ kind: "ok", msg: "Select the text above and copy it manually." });
    }
  };

  const restore = (text: string) => {
    try {
      const valid = validateState(JSON.parse(text));
      if (!valid) {
        setStatus({ kind: "err", msg: "That isn't a valid Monarch backup." });
        return;
      }
      useStore.getState().replaceState(valid);
      setStatus({ kind: "ok", msg: "Backup restored ✓" });
      setImportOpen(false);
    } catch {
      setStatus({ kind: "err", msg: "Could not read that backup." });
    }
  };

  const onFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => restore(String(reader.result));
    reader.onerror = () => setStatus({ kind: "err", msg: "Could not read that file." });
    reader.readAsText(file);
  };

  return (
    <div className="card space-y-3 p-4">
      <div>
        <div className="label mb-1">Backup &amp; restore</div>
        <p className="text-[11px] text-muted">
          Your data lives only in this browser. Keep a backup to stay safe or move to another device.
        </p>
      </div>
      <div className="flex gap-2">
        <button onClick={openExport} className="btn-ghost flex-1 text-xs">
          ⬇ Export
        </button>
        <button
          onClick={() => {
            setPaste("");
            setStatus(null);
            setImportOpen(true);
          }}
          className="btn-ghost flex-1 text-xs"
        >
          ⬆ Import
        </button>
      </div>
      {status && !exportOpen && !importOpen && (
        <p className={status.kind === "ok" ? "text-xs text-success" : "text-xs text-danger"}>
          {status.msg}
        </p>
      )}

      {/* Export modal */}
      <Sheet open={exportOpen} onClose={() => setExportOpen(false)} title="Export backup">
        <div className="space-y-3">
          <p className="text-xs text-muted">
            Copy this text somewhere safe (notes, email), or download it as a file.
          </p>
          <textarea
            readOnly
            value={json}
            rows={8}
            onFocus={(e) => e.currentTarget.select()}
            className="input resize-none font-mono text-[10px] leading-snug"
          />
          <div className="flex gap-2">
            <button onClick={copyText} className="btn-primary flex-1">
              Copy
            </button>
            <button onClick={downloadFile} className="btn-ghost flex-1">
              Download file
            </button>
          </div>
          {status && (
            <p className={status.kind === "ok" ? "text-xs text-success" : "text-xs text-danger"}>
              {status.msg}
            </p>
          )}
        </div>
      </Sheet>

      {/* Import modal */}
      <Sheet open={importOpen} onClose={() => setImportOpen(false)} title="Import backup">
        <div className="space-y-3">
          <p className="text-xs text-danger">Importing replaces everything on this device.</p>
          <button onClick={() => fileRef.current?.click()} className="btn-ghost w-full">
            Choose a backup file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <div className="text-center text-[10px] uppercase tracking-wider text-faint">or paste</div>
          <textarea
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            rows={6}
            placeholder="Paste your backup text here…"
            className="input resize-none font-mono text-[10px] leading-snug"
          />
          <button
            onClick={() => restore(paste)}
            disabled={paste.trim().length < 2}
            className="btn-primary w-full"
          >
            Restore from pasted text
          </button>
          {status && (
            <p className={status.kind === "ok" ? "text-xs text-success" : "text-xs text-danger"}>
              {status.msg}
            </p>
          )}
        </div>
      </Sheet>
    </div>
  );
}
