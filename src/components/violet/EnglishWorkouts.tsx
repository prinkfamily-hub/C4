import { useEffect, useRef, useState } from "react";
import { BookOpen, Headphones, Mic, PenLine, Volume2, Play, Square, Save, RotateCcw, Bookmark, Download, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { READING_PASSAGES, LISTENING_EXERCISES, SPEAKING_PROMPTS, WRITING_PROMPTS, PHONETIC_SOUNDS, type ExerciseQuestion } from "@/lib/english-content";
import { CEFR_LEVELS, type ActivityRecord, type CefrLevel, type WritingEntry } from "@/lib/english-types";
import { recordWorkout, saveWritingEntry, scoreWorkout, toggleSavedSound, useLearningState, workoutHistory, minutesThisWeek } from "@/lib/english-store";
import { uid } from "@/lib/violet-store";

const SKILLS = [
  { id: "listening", label: "Listening", icon: Headphones },
  { id: "speaking", label: "Speaking", icon: Mic },
  { id: "reading", label: "Reading", icon: BookOpen },
  { id: "writing", label: "Writing", icon: PenLine },
  { id: "pronunciation", label: "Pronunciation", icon: Volume2 },
] as const;
export type WorkoutSkill = ActivityRecord["skill"];
const fieldClass = "w-full min-w-0 rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground";

export function EnglishWorkouts({ initialSkill = "listening", standalone = false }: { initialSkill?: WorkoutSkill; standalone?: boolean }) {
  const { state, update, hydrated } = useLearningState();
  const [skill, setSkill] = useState<WorkoutSkill>(initialSkill);
  const [level, setLevel] = useState<CefrLevel>("A2");
  const [resourceId, setResourceId] = useState("");
  const [history, setHistory] = useState(false);
  const resources = skill === "reading" ? READING_PASSAGES.filter((r) => r.level === level)
    : skill === "listening" ? LISTENING_EXERCISES.filter((r) => r.level === level)
    : skill === "speaking" ? SPEAKING_PROMPTS.filter((r) => r.level === level)
    : skill === "writing" ? WRITING_PROMPTS.filter((r) => r.level === level)
    : PHONETIC_SOUNDS.map((r) => ({ ...r, title: `${r.symbol} ${r.name}` }));
  const selected = resources.find((r) => r.id === resourceId) ?? resources[0];
  const attempts = workoutHistory(state, skill);
  const chooseSkill = (next: WorkoutSkill) => { setSkill(next); setResourceId(""); setHistory(false); };

  return <section aria-label="Skill workouts" className="min-w-0 space-y-5 border-b border-border pb-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs text-neon-pink">A2 → C1</p><h2 className="font-display text-xl text-foreground">Skill Workouts</h2></div>
      <span className="font-mono text-xs text-neon-blue">{state.activities.length} attempts · {minutesThisWeek(state)} min this week</span>
    </header>
    <div className={standalone ? "hidden" : "flex flex-wrap gap-2"} aria-label="Workout skills">
      {SKILLS.map(({ id, label, icon: Icon }) => <Button key={id} variant={skill === id ? "secondary" : "outline"} aria-pressed={skill === id} onClick={() => chooseSkill(id)} className="h-auto min-h-9 whitespace-normal text-sm tracking-normal"><Icon />{label}</Button>)}
    </div>
    <div className="grid min-w-0 gap-3 sm:grid-cols-[100px_minmax(0,1fr)_auto]">
      <label className="space-y-1 text-xs text-muted-foreground">Level<select aria-label="Workout level" className={fieldClass} value={level} onChange={(e) => { setLevel(e.target.value as CefrLevel); setResourceId(""); }}>{CEFR_LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
      <label className="min-w-0 space-y-1 text-xs text-muted-foreground">{skill === "pronunciation" ? "Sound" : "Exercise"}<select aria-label="Workout exercise" className={fieldClass} value={selected?.id ?? ""} onChange={(e) => setResourceId(e.target.value)}>{resources.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></label>
      <Button variant="outline" className="self-end" aria-pressed={history} onClick={() => setHistory(!history)}><History />{history ? "Workout" : `History (${attempts.length})`}</Button>
    </div>
    {!hydrated ? <p role="status">Loading saved workouts…</p> : history ? <div className="space-y-3">
      {attempts.length === 0 ? <p className="text-sm text-muted-foreground">No {skill} attempts yet.</p> : attempts.map((a) => <details key={a.id} className="border-b border-border py-3">
        <summary className="cursor-pointer text-sm"><span className="text-neon-blue">{a.level}</span> · {a.title} · {a.minutes} min {a.score !== undefined ? `· ${a.score}%` : a.selfAssessment ? `· Self-rating ${a.selfAssessment}/5` : ""}<span className="mt-1 block text-xs text-muted-foreground">{new Date(a.completedAt).toLocaleString()}</span></summary>
        {a.notes && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{a.notes}</p>}
        {!!a.difficultExpressions?.length && <p className="mt-2 text-sm text-neon-pink">Expressions: {a.difficultExpressions.join(", ")}</p>}
      </details>)}
    </div> : selected ? <Workout key={`${skill}-${level}-${selected.id}`} skill={skill} level={level} resourceId={selected.id} state={state} update={update} /> : <p>No exercises available.</p>}
  </section>;
}

export function SpeechPlayer({ text }: { text: string }) {
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState("0.9");
  const [error, setError] = useState("");
  useEffect(() => { setSupported("speechSynthesis" in window); return () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }; }, []);
  const play = () => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = Number(rate);
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang === "en-US");
    if (voice) utterance.voice = voice;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = (e) => { setPlaying(false); if (e.error !== "canceled" && e.error !== "interrupted") setError("Audio could not play. The transcript is available below."); };
    setError(""); setPlaying(true); window.speechSynthesis.speak(utterance);
  };
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" disabled={!supported} onClick={playing ? () => { window.speechSynthesis.cancel(); setPlaying(false); } : play}>{playing ? <Square /> : <Play />}{playing ? "Stop audio" : "Play audio"}</Button>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">Speed<select aria-label="Audio speed" value={rate} onChange={(e) => setRate(e.target.value)} className={fieldClass}><option value="0.7">0.7×</option><option value="0.9">0.9×</option><option value="1">1×</option><option value="1.2">1.2×</option></select></label>
      <span className="text-xs text-muted-foreground">Browser voice · English (US)</span>
    </div>
    {!supported && <p className="text-xs text-muted-foreground">Audio is unavailable in this browser. The text remains available.</p>}
    {error && <p role="alert" className="text-sm text-neon-pink">{error}</p>}
  </div>;
}

function VoiceRecorder() {
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const mounted = useRef(true);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; if (recorder.current?.state === "recording") recorder.current.stop(); stream.current?.getTracks().forEach((t) => t.stop()); }; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const start = async () => {
    setError(""); setPending(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error("unsupported");
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { media.getTracks().forEach((t) => t.stop()); return; }
      stream.current = media;
      const next = new MediaRecorder(media);
      recorder.current = next;
      const chunks: Blob[] = [];
      next.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      next.onstop = () => {
        media.getTracks().forEach((t) => t.stop());
        if (mounted.current) { setUrl(URL.createObjectURL(new Blob(chunks, { type: next.mimeType }))); setRecording(false); }
      };
      next.start(); setRecording(true);
    } catch { stream.current?.getTracks().forEach((t) => t.stop()); if (mounted.current) setError("Microphone unavailable or permission denied. You can still save a typed transcript and self-rating."); }
    finally { if (mounted.current) setPending(false); }
  };
  return <div className="space-y-3">
    <Button variant="outline" disabled={pending} onClick={recording ? () => recorder.current?.stop() : start}>{recording ? <Square /> : <Mic />}{recording ? "Stop recording" : pending ? "Opening microphone…" : "Record practice"}</Button>
    {recording && <p role="status" className="text-sm text-neon-pink">Recording…</p>}
    {error && <p role="alert" className="text-sm text-neon-pink">{error}</p>}
    {url && <div className="space-y-2"><audio controls src={url} className="w-full" /><Button variant="outline" asChild><a href={url} download="english-practice.webm"><Download />Download recording</a></Button><p className="text-xs text-muted-foreground">Recording is temporary. Download it before leaving this exercise; saved history keeps your text and self-rating.</p></div>}
  </div>;
}

function Questions({ questions, answers, setAnswers, submitted }: { questions: ExerciseQuestion[]; answers: Record<string, number>; setAnswers: (a: Record<string, number>) => void; submitted: boolean }) {
  return <div className="space-y-5">{questions.map((q, i) => <fieldset key={q.id} className="space-y-2"><legend className="mb-2 text-sm font-semibold">{i + 1}. {q.prompt}</legend>{q.options.map((option, index) => <label key={index} className={`flex cursor-pointer items-start gap-2 rounded-sm border px-3 py-2 text-sm ${submitted && index === q.correctIndex ? "border-neon-blue text-neon-blue" : "border-border"}`}><input type="radio" name={q.id} checked={answers[q.id] === index} disabled={submitted} onChange={() => setAnswers({ ...answers, [q.id]: index })} className="mt-1 accent-primary" /><span>{option}</span></label>)}{submitted && <p className="text-sm text-muted-foreground">{q.explanation}</p>}</fieldset>)}</div>;
}

function Workout({ skill, level, resourceId, state, update }: { skill: WorkoutSkill; level: CefrLevel; resourceId: string; state: ReturnType<typeof useLearningState>["state"]; update: ReturnType<typeof useLearningState>["update"] }) {
  const reading = READING_PASSAGES.find((r) => r.id === resourceId);
  const listening = LISTENING_EXERCISES.find((r) => r.id === resourceId);
  const speaking = SPEAKING_PROMPTS.find((r) => r.id === resourceId);
  const writing = WRITING_PROMPTS.find((r) => r.id === resourceId);
  const sound = PHONETIC_SOUNDS.find((r) => r.id === resourceId);
  const title = reading?.title ?? listening?.title ?? speaking?.title ?? writing?.title ?? sound?.name ?? "Workout";
  const questions = reading?.questions ?? listening?.questions ?? [];
  const previousDraft = state.writing.find((w) => w.prompt === writing?.prompt && w.isDraft);
  const [entryId] = useState(() => previousDraft?.id ?? uid());
  const [text, setText] = useState(previousDraft?.content ?? "");
  const [notes, setNotes] = useState("");
  const [expressions, setExpressions] = useState("");
  const [minutes, setMinutes] = useState("10");
  const [rating, setRating] = useState("3");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const minuteValue = Number(minutes);
  const validMinutes = Number.isFinite(minuteValue) && minuteValue > 0 && minuteValue <= 600;
  const complete = questions.length ? questions.every((q) => answers[q.id] !== undefined) : text.trim().length > 0;
  const document = (draft: boolean): WritingEntry | undefined => {
    if (!writing) return undefined;
    const now = new Date().toISOString();
    const old = state.writing.find((w) => w.id === entryId);
    return { id: entryId, title, level, type: writing.type, prompt: writing.prompt, content: text.trim(), isDraft: draft, feedbackNotes: notes.trim(), createdAt: old?.createdAt ?? now, updatedAt: now, revisions: [{ id: uid(), content: text.trim(), savedAt: now, note: draft ? "Draft saved" : "Workout completed" }, ...(old?.revisions ?? [])] };
  };
  const save = (draft = false) => {
    try {
      setSaveError("");
      const entry = document(draft);
      if (draft && entry) { update((s) => saveWritingEntry(s, entry)); setMessage("Draft saved."); return; }
      if (!complete || !validMinutes || submitted) return;
      const score = questions.length ? scoreWorkout(questions, answers) : undefined;
      const quizNotes = questions.map((q) => `${q.prompt}\nYour answer: ${q.options[answers[q.id]] ?? ""}\nCorrect answer: ${q.options[q.correctIndex]}\n${q.explanation}`).join("\n\n");
      const activity: ActivityRecord = { id: uid(), skill, level, resourceId, title, minutes: minuteValue, completedAt: new Date().toISOString(), notes: [text.trim(), notes.trim(), quizNotes].filter(Boolean).join("\n\n"), difficultExpressions: expressions.split(",").map((e) => e.trim()).filter(Boolean), ...(score === undefined ? { selfAssessment: Number(rating) } : { score }) };
      update((s) => recordWorkout(s, activity, entry)); setSubmitted(true); setMessage(score === undefined ? "Attempt saved." : `Attempt saved · ${score}%`);
    } catch { setSaveError("Your attempt could not be saved. Browser storage may be full or unavailable; keep your text and try again."); }
  };
  return <div className="min-w-0 space-y-5">
    <div className="border-t border-border pt-4"><h3 className="text-lg text-neon-blue">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{reading?.description ?? listening?.description ?? speaking?.instruction ?? writing?.prompt ?? sound?.type}</p></div>
    {reading && <article className="whitespace-pre-wrap text-base leading-8 text-foreground">{reading.content}</article>}
    {listening && <><SpeechPlayer text={listening.transcript} /><details><summary className="cursor-pointer text-sm text-neon-blue">Transcript</summary><p className="mt-3 text-base leading-7">{listening.transcript}</p><p className="mt-3 text-sm text-muted-foreground">{listening.expressions.join(" · ")}</p></details></>}
    {(speaking || writing) && <ul className="list-inside list-disc text-sm leading-7 text-muted-foreground">{(speaking?.objectives ?? writing?.objectives)?.map((o) => <li key={o}>{o}</li>)}</ul>}
    {sound && <div className="space-y-3"><div className="font-mono text-4xl text-neon-pink">{sound.symbol}</div><p className="text-lg">{sound.example}</p><p className="text-sm leading-6">{sound.tip}</p><p className="text-sm text-muted-foreground">{sound.difficulty}</p><div className="flex flex-wrap gap-2"><SpeechPlayer text={sound.example} /><Button variant="outline" aria-pressed={state.savedSounds.includes(sound.id)} onClick={() => { try { update((s) => toggleSavedSound(s, sound.id)); } catch { setSaveError("Could not save sound. Browser storage is unavailable."); } }}><Bookmark />{state.savedSounds.includes(sound.id) ? "Saved sound" : "Save sound"}</Button></div></div>}
    {(speaking || sound) && <VoiceRecorder />}
    {questions.length > 0 ? <Questions questions={questions} answers={answers} setAnswers={setAnswers} submitted={submitted} /> : <label className="block space-y-2 text-sm">{writing ? "Your writing" : speaking ? "Transcript / spoken response" : "Practice notes / words you practiced"}<Textarea aria-label="Workout response" value={text} disabled={submitted} onChange={(e) => { setText(e.target.value); setMessage(""); }} rows={8} className="bg-background text-base leading-7" /><span className="text-xs text-muted-foreground">{text.trim() ? text.trim().split(/\s+/).length : 0} words</span></label>}
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm">Minutes practiced<Input aria-label="Minutes practiced" type="number" min="1" max="600" step="1" value={minutes} disabled={submitted} onChange={(e) => setMinutes(e.target.value)} className="bg-background" /></label>
      {!questions.length && <label className="space-y-1 text-sm">Self-rating<select aria-label="Self-rating" className={fieldClass} value={rating} disabled={submitted} onChange={(e) => setRating(e.target.value)}>{[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r}/5 · {r === 1 ? "Difficult" : r === 5 ? "Confident" : "Practicing"}</option>)}</select></label>}
      <label className="space-y-1 text-sm sm:col-span-2">Reflection (optional)<Textarea aria-label="Reflection" rows={2} value={notes} disabled={submitted} onChange={(e) => setNotes(e.target.value)} className="bg-background" /></label>
      {questions.length > 0 && <label className="space-y-1 text-sm sm:col-span-2">Difficult expressions (comma-separated)<Input aria-label="Difficult expressions" value={expressions} disabled={submitted} onChange={(e) => setExpressions(e.target.value)} className="bg-background" /></label>}
    </div>
    <div className="flex flex-wrap gap-2">
      <Button disabled={!complete || !validMinutes || submitted} onClick={() => save()}><Save />Save attempt</Button>
      {writing && <Button variant="outline" disabled={!text.trim() || submitted} onClick={() => save(true)}><Save />Save draft</Button>}
      {submitted && <Button variant="outline" onClick={() => { setSubmitted(false); setAnswers({}); setMessage(""); }}><RotateCcw />Try again</Button>}
    </div>
    {message && <p role="status" className="text-sm text-neon-blue">{message}</p>}
    {saveError && <p role="alert" className="text-sm text-neon-pink">{saveError}</p>}
    {writing && state.writing.some((w) => w.prompt === writing.prompt) && <details className="border-t border-border pt-3"><summary className="cursor-pointer text-sm text-neon-blue">Saved writing & revisions</summary>{state.writing.filter((w) => w.prompt === writing.prompt).map((w) => <div key={w.id} className="mt-3 space-y-2"><p className="text-sm text-muted-foreground">{w.isDraft ? "Draft" : "Completed"} · {new Date(w.updatedAt).toLocaleString()}</p><p className="whitespace-pre-wrap break-words text-sm">{w.content}</p>{w.revisions.map((r) => <details key={r.id}><summary className="cursor-pointer text-xs text-muted-foreground">{r.note} · {new Date(r.savedAt).toLocaleString()}</summary><p className="mt-2 whitespace-pre-wrap break-words text-sm">{r.content}</p></details>)}</div>)}</details>}
  </div>;
}
