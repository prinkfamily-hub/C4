import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportBackup, importBackup } from "@/lib/violet-backup";

export function BackupControls() {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost" className="btn-hud h-auto whitespace-normal" onClick={() => {
        try {
          const url = URL.createObjectURL(new Blob([JSON.stringify(exportBackup(), null, 2)], { type: "application/json" }));
          const link = document.createElement("a"); link.href = url; link.download = "violet-os-backup.json"; link.click();
          URL.revokeObjectURL(url); setMessage("Backup exported.");
        } catch { setMessage("Export failed. Check browser storage."); }
      }}><Download /> Export JSON</Button>
      <Button variant="ghost" className="btn-hud h-auto whitespace-normal" onClick={() => file.current?.click()}><Upload /> Import JSON</Button>
    </div>
    <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Import backup file" onChange={async (e) => {
      const selected = e.target.files?.[0]; e.target.value = "";
      if (!selected) return;
      if (selected.size > 10 * 1024 * 1024) { setMessage("Backup exceeds 10 MB."); return; }
      try {
        const data: unknown = JSON.parse(await selected.text());
        if (!window.confirm("Replace matching VIOLET records with this backup? Other records will be kept.")) return;
        importBackup(data); setMessage("Backup imported.");
      } catch { setMessage("Invalid backup. Your records were not changed."); }
    }} />
    <p role="status" className="text-xs text-muted-foreground">{message}</p>
  </div>;
}