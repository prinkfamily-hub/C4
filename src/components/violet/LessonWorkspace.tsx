import { useState } from "react";
import { ArrowLeft, Bookmark, Save, Pencil, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { lessonStage, lessonWorkspace } from "@/lib/learning-engine";
import { recordLessonEvidence, logActivity, scoreWorkout, useLearningState } from "@/lib/english-store";
import { uid } from "@/lib/violet-store";
import type { ExerciseQuestion } from "@/lib/english-content";
import { SpeechPlayer } from "./EnglishWorkouts";

export function LearningQuiz({ questions, answers, onAnswer, submitted }: { questions: ExerciseQuestion[]; answers: Record<string, number>; onAnswer: (answers: Record<string, number>) => void; submitted: boolean }) {
 return <div className="space-y-5">{questions.map((q, i) => <fieldset key={q.id}><legend className="mb-2 text-base font-semibold">{i+1}. {q.prompt}</legend><div className="space-y-2">{q.options.map((option,j) => <label key={j} className={`flex cursor-pointer items-start gap-3 rounded-sm border p-3 text-sm ${submitted && j === q.correctIndex ? 'border-neon-blue text-neon-blue' : 'border-border'}`}><input type="radio" name={q.id} checked={answers[q.id] === j} disabled={submitted} onChange={() => onAnswer({...answers,[q.id]:j})} className="mt-1 accent-primary"/><span>{option}</span></label>)}</div>{submitted && <p className="mt-2 text-sm leading-6 text-muted-foreground">{q.explanation}</p>}</fieldset>)}</div>;
}

type Props={ id:string; onBack:()=>void; onWorkouts:()=>void };
export function LessonWorkspace({id,onBack,onWorkouts}:Props){
 const {state,update}=useLearningState();
 const lesson=lessonWorkspace(id,state);
 const [mode,setMode]=useState<'learn'|'practice'|'assessment'>('learn');
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [response,setResponse]=useState('');
 const [notes,setNotes]=useState(state.lessonNotes[id]??'');
 const [submitted,setSubmitted]=useState(false);
 const [message,setMessage]=useState('');
 const [editing,setEditing]=useState(false);
 const [edit,setEdit]=useState({title:lesson?.title??'',objective:lesson?.objective??'',explanation:lesson?.explanation??'',activity:lesson?.activity??''});
 const [rating,setRating]=useState('3');
 if(!lesson)return <p>Lesson not found.</p>;
 const stage=lessonStage(state,id);
 const save=(action:()=>void,success:string)=>{try{action();setMessage(success);}catch{setMessage('Could not save. Browser storage may be full or unavailable. Keep your text and try again.');}};
 const questions=mode==='practice'?lesson.guidedQuestions:lesson.questions;
 const result=()=>save(()=>{
  const now=new Date().toISOString();
  const kind=mode==='assessment'?'assessed':'practiced';
  const score=questions.length?scoreWorkout(questions,answers):undefined;
  update(s=>{
   let next=recordLessonEvidence(s,{id:uid(),lessonId:id,kind,createdAt:now,answers,response,...(score!==undefined?{score}:{})});
   if(mode==='assessment' && !['grammar','vocabulary'].includes(lesson.skill)) next=logActivity(next,{id:uid(),skill:lesson.skill as 'reading'|'writing'|'speaking'|'listening'|'pronunciation',level:lesson.level,title:lesson.title,resourceId:id,minutes:lesson.minutes,completedAt:now,notes:response,...(score!==undefined?{score}:{selfAssessment:Number(rating)})});
   if(mode==='assessment'){
    const mistakes=questions.filter(q=>answers[q.id]!==q.correctIndex).map(q=>({id:uid(),incorrect:q.options[answers[q.id]]??'',corrected:q.options[q.correctIndex]??'',explanation:q.explanation,category:lesson.skill==='grammar'?'Grammar' as const:lesson.skill==='vocabulary'?'Vocabulary' as const:lesson.skill==='listening'?'Listening comprehension' as const:'Sentence structure' as const,lessonId:id,createdAt:now}));
    next={...next,errors:[...mistakes,...next.errors]};
   }
   return next;
  });setSubmitted(true);
 },`${mode==='assessment'?'Assessment':'Practice'} saved${questions.length?` · ${scoreWorkout(questions,answers)}%`:' · self-assessed, no objective score'}.`);
 return <section className="min-w-0 space-y-5" aria-label="Lesson workspace">
  <div className="flex flex-wrap justify-between gap-2"><Button variant="outline" onClick={onBack}><ArrowLeft/>Learning path</Button><div className="flex gap-2"><Button variant="outline" size="icon" title="Favorite lesson" aria-label="Favorite lesson" aria-pressed={state.favoriteLessons.includes(id)} onClick={()=>save(()=>update(s=>({...s,favoriteLessons:s.favoriteLessons.includes(id)?s.favoriteLessons.filter(x=>x!==id):[...s.favoriteLessons,id]})),'Favorites updated.')}><Bookmark/></Button><Button variant="outline" onClick={()=>setEditing(!editing)}><Pencil/>Edit lesson</Button></div></div>
  <header><p className="text-xs text-neon-pink">{lesson.level} / Communication module / {lesson.unitTitle}</p><h2 className="mt-2 text-2xl text-foreground">{lesson.title}</h2><p className="mt-2 font-mono text-xs text-neon-blue">{stage.replace('-',' ')} · {lesson.skill} · {lesson.minutes} min</p></header>
  {editing&&<form onSubmit={e=>{e.preventDefault();save(()=>update(s=>({...s,lessonOverrides:{...s.lessonOverrides,[id]:edit}})),'Lesson updated.');setEditing(false);}} className="space-y-3 border-y border-border py-4">{(['title','objective','explanation','activity'] as const).map(key=><label key={key} className="block space-y-1 text-sm capitalize">{key}{key==='title'?<Input required value={edit[key]} onChange={e=>setEdit({...edit,[key]:e.target.value})}/>:<Textarea required rows={key==='explanation'?6:2} value={edit[key]} onChange={e=>setEdit({...edit,[key]:e.target.value})}/>}</label>)}<Button type="submit"><Save/>Save lesson</Button></form>}
  <div className="flex flex-wrap gap-2">{(['learn','practice','assessment'] as const).map(v=><Button key={v} variant={mode===v?'secondary':'outline'} aria-pressed={mode===v} onClick={()=>{setMode(v);setAnswers({});setSubmitted(false);setMessage('');}}>{v==='learn'?'Learn':v==='practice'?'Guided practice':'Independent assessment'}</Button>)}</div>
  {mode==='learn'?<div className="space-y-5">
   <div><h3 className="text-sm text-neon-blue">Learning objective</h3><p className="mt-2 text-base leading-7">{lesson.objective}</p></div>
   <div><h3 className="text-sm text-neon-blue">Prerequisite knowledge</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{lesson.prerequisites}</p></div>
   <div><h3 className="text-sm text-neon-blue">Explanation</h3>{lesson.skill==='listening'&&<div className="my-3"><SpeechPlayer text={lesson.explanation}/></div>}<p className="mt-2 whitespace-pre-wrap text-base leading-8">{lesson.explanation}</p></div>
   {lesson.topic&&<dl className="grid gap-3 border-y border-border py-4">{[['Positive',lesson.topic.positive],['Negative',lesson.topic.negative],['Question form',lesson.topic.questionForm]].map(([label,value])=><div key={label}><dt className="text-xs text-neon-pink">{label}</dt><dd className="mt-1 text-base">{value}</dd></div>)}</dl>}
   <div><h3 className="text-sm text-neon-blue">Examples</h3><ul className="mt-2 space-y-2 text-sm leading-6">{lesson.examples.map(x=><li key={x}>{x}</li>)}</ul></div>
   <div><h3 className="text-sm text-neon-pink">Common mistakes</h3><ul className="mt-2 space-y-2 text-sm leading-6">{lesson.mistakes.map(x=><li key={x}>{x}</li>)}</ul></div>
   <Button onClick={()=>setMode('practice')}><Check/>Start guided practice</Button>
  </div>:<div className="space-y-5">
   <p className="text-base leading-7">{mode==='practice'?lesson.guidedTask:lesson.activity}</p>
   {questions.length>0?<LearningQuiz questions={questions} answers={answers} onAnswer={setAnswers} submitted={submitted}/>:<p className="text-sm text-muted-foreground">Complete the task in your own words and reflect on it. This records practice, not objectively validated mastery.</p>}
   <label className="block space-y-2 text-sm">Your independent response / reflection<Textarea aria-label="Lesson response" rows={6} value={response} disabled={submitted} onChange={e=>setResponse(e.target.value)}/></label>
   {!questions.length&&<label className="block space-y-2 text-sm">Self-assessment<select aria-label="Lesson self-assessment" value={rating} onChange={e=>setRating(e.target.value)} disabled={submitted} className="w-full rounded-sm border border-input bg-background p-2">{[1,2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>}
   <div className="flex flex-wrap gap-2"><Button disabled={submitted||(questions.length?questions.some(q=>answers[q.id]===undefined):!response.trim())} onClick={result}><Save/>Save {mode==='practice'?'practice':'assessment'}</Button>{submitted&&<Button variant="outline" onClick={()=>{setSubmitted(false);setAnswers({});setMessage('');}}><RotateCcw/>Try again</Button>}{!['grammar','vocabulary'].includes(lesson.skill)&&<Button variant="outline" onClick={onWorkouts}>Open skill workouts</Button>}</div>
  </div>}
  <div className="border-t border-border pt-4"><label className="block space-y-2 text-sm">Lesson notes<Textarea aria-label="Lesson notes" value={notes} onChange={e=>setNotes(e.target.value)}/></label><Button variant="outline" className="mt-2" onClick={()=>save(()=>update(s=>({...s,lessonNotes:{...s.lessonNotes,[id]:notes}})),'Notes saved.')}><Save/>Save notes</Button></div>
  <Button variant="outline" disabled={!notes.trim()} onClick={()=>save(()=>update(s=>recordLessonEvidence(s,{id:uid(),lessonId:id,kind:'reviewed',createdAt:new Date().toISOString(),response:notes})),'Lesson review saved; mastery is unchanged.')}><RotateCcw/>Log lesson review</Button>
  <p className="text-xs leading-6 text-muted-foreground">Mastery requires two objective assessments of at least 80% on different days. Opening a lesson, guided practice, and self-ratings do not establish mastery.</p>
  {message&&<p role="status" className="text-sm text-neon-blue">{message}</p>}
  <details className="border-t border-border pt-3"><summary className="cursor-pointer text-sm">Learning history ({state.lessonEvidence.filter(e=>e.lessonId===id).length})</summary>{state.lessonEvidence.filter(e=>e.lessonId===id).map(e=><div key={e.id} className="mt-3 border-b border-border pb-3 text-sm"><p>{e.kind} {e.score!==undefined?`· ${e.score}%`:''} · {new Date(e.createdAt).toLocaleString()}</p><p className="mt-2 whitespace-pre-wrap">{e.response}</p></div>)}</details>
 </section>;
}
