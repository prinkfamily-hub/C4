import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GEMINI_KEY_STORAGE, GEMINI_MODEL, geminiKeySource } from "@/lib/gemini";
import { useLocalState } from "@/lib/violet-store";
import { Panel } from "./HUD";

export function SettingsPanel() {
  const [saved, setSaved] = useLocalState<string>(GEMINI_KEY_STORAGE, "");
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const source = geminiKeySource();

  useEffect(() => {
    setDraft(saved);
  }, [saved]);

  return (
    <Panel tag="SETTINGS" title="Gemini connection" accent="blue">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(draft.trim());
          setNotice(draft.trim() ? "Saved in this browser." : "Cleared the saved key.");
        }}
      >
        <p className="text-sm text-muted-foreground">
          Violet answers with {GEMINI_MODEL}. The app uses <span className="font-mono text-neon-blue">VITE_GEMINI_API_KEY</span> when it is set, and this saved key only when that variable is empty.
        </p>
        <p className="text-xs tracking-[0.2em] text-neon-pink">
          {source === "environment" ? "ENVIRONMENT KEY ACTIVE" : source === "settings" ? "SAVED KEY ACTIVE" : "NO KEY YET"}
        </p>
        <label className="block space-y-2 text-sm">
          Gemini API key
          <Input
            type="password"
            autoComplete="off"
            aria-label="Gemini API key"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Used when VITE_GEMINI_API_KEY is empty"
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Save key</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraft("");
              setSaved("");
              setNotice("Cleared the saved key.");
            }}
          >
            Clear saved key
          </Button>
        </div>
        {notice && <p role="status" className="text-sm text-neon-blue">{notice}</p>}
      </form>
    </Panel>
  );
}
