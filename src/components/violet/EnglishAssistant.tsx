import { useState } from 'react';
import { Send, Brain, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { askEnglishAssistant } from '@/lib/gemini';
import { appendAssistantMessages, assistantLearningContext, useLearningState } from '@/lib/english-store';
import { CEFR_LEVELS, type CefrLevel } from '@/lib/english-types';
import { nextLearningTask } from '@/lib/learning-engine';
import type { SectionId } from './Sidebar';
import { uid } from '@/lib/violet-store';

export function EnglishAssistant({onNavigate,onLesson}:{onNavigate:(id:SectionId)=>void;onLesson:(id:string)=>void}) {
 const {state,update,hydrated}=useLearningState();
 const [level,setLevel]=useState<CefrLevel>('A2');const [message,setMessage]=useState('');const [pending,setPending]=useState(false);const [error,setError]=useState('');const [unsaved,setUnsaved]=useState('');
 const next=nextLearningTask(state);
 const send=async()=>{
  if(pending||!message.trim())return;setPending(true);setError('');setUnsaved('');
  const text=message.trim();
  try {
   const result=await askEnglishAssistant({message:text,level,history:state.assistantMessages.slice(-8).map(m=>({role:m.role,content:m.content.slice(0,4000)})),learningContext:assistantLearningContext(state)});
   if(!result.ok){setError(result.error);return;}
   try{update(s=>appendAssistantMessages(s,[{id:uid(),role:'user',content:text,createdAt:new Date().toISOString()},{id:uid(),role:'assistant',content:result.reply,createdAt:new Date().toISOString()}]));setMessage('');}
   catch{setUnsaved(result.reply);setError('Violet replied, but browser storage could not save this conversation. Copy the reply before leaving.');}
  }catch{setError('Violet could not complete this request. Your message is still here; try again when the connection is available.');}
  finally{setPending(false);}
 };
 return <section aria-label="AI English Assistant" className="space-y-5">
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><h2 className="flex items-center gap-2 text-lg text-neon-blue"><Brain/>Violet / English tutor</h2><label className="text-sm">Practice level<select aria-label="Assistant level" value={level} disabled={pending} onChange={e=>setLevel(e.target.value as CefrLevel)} className="ml-3 rounded-sm border border-input bg-background p-2">{CEFR_LEVELS.map(l=><option key={l}>{l}</option>)}</select></label></div>
  <div className="space-y-3 border-b border-border pb-4"><p className="text-xs text-neon-pink">FROM YOUR LEARNING RECORD</p><p>{next.title}</p><p className="text-sm text-muted-foreground">{next.reason}</p><Button variant="outline" onClick={()=>next.lessonId?onLesson(next.lessonId):onNavigate(next.view)}><ArrowRight/>Open recommended activity</Button></div>
  {!hydrated?<p role="status">Opening saved conversation…</p>:!state.assistantMessages.length?<p className="text-sm text-muted-foreground">No conversation yet.</p>:<div role="log" aria-label="Conversation" className="space-y-5">{state.assistantMessages.map(m=><article key={m.id} className="border-l-2 border-border pl-4"><p className={m.role==='assistant'?'text-xs text-neon-blue':'text-xs text-neon-pink'}>{m.role==='assistant'?'VIOLET':'YOU'}</p><p className="mt-2 whitespace-pre-wrap break-words text-base leading-7">{m.content}</p></article>)}</div>}
  {unsaved&&<p className="whitespace-pre-wrap break-words leading-7">{unsaved}</p>}
  <form className="space-y-3" onSubmit={e=>{e.preventDefault();void send();}}><label className="block space-y-2 text-sm">Message Violet<Textarea aria-label="Message Violet" maxLength={4000} required rows={5} disabled={pending} value={message} onChange={e=>setMessage(e.target.value)}/></label><div className="flex flex-wrap justify-between gap-3"><Button type="submit" disabled={pending||!hydrated||!message.trim()}><Send/>{pending?'Violet is thinking…':'Send message'}</Button><Button variant="outline" disabled={pending||!state.assistantMessages.length} onClick={()=>{if(!window.confirm('Clear the saved conversation? Your learning progress will be kept.'))return;try{update(s=>({...s,assistantMessages:[]}));setError('');}catch{setError('Could not clear the saved conversation.');}}}><Trash2/>Clear conversation</Button></div></form>
  {pending&&<p role="status" className="text-sm text-neon-blue">Preparing your English response…</p>}{error&&<p role="alert" className="text-sm text-neon-pink">{error}</p>}
  <p className="text-xs leading-6 text-muted-foreground">AI guidance can be inaccurate. Selected level, recent conversation, and learning totals are sent to Gemini when you send a message. Recordings are not analyzed, and CEFR estimates are not certification. Add a key in Settings when VITE_GEMINI_API_KEY is not set.</p>
 </section>;
}
