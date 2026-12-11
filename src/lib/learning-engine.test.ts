import { describe, expect, test } from "bun:test";
import { EMPTY_LEARNING_STATE, recordLessonEvidence, reviewWithHistory, addVocabularyWord, normalizeLearningState, completeImmersion } from "./english-store";
import { lessonStage, nextLearningTask, levelRequirements, checkpointQuestions, revisionLessons, vocabularyReviewQueue, lessonWorkspace } from "./learning-engine";
import { ALL_LESSONS } from './english-content';
import type { LessonEvidence } from "./english-types";
const evidence = (kind: LessonEvidence['kind'], score?: number, day = 9): LessonEvidence => ({ id: `e-${kind}-${day}`, lessonId: "a2-routine-grammar", kind, createdAt: `2026-12-${day.toString().padStart(2,'0')}T12:00:00Z`, ...(score !== undefined ? { score } : {}) });
describe('evidence-based learning', () => {
 test('opening a lesson introduces it without completing or mastering it', () => {
  const s=recordLessonEvidence(EMPTY_LEARNING_STATE,evidence('introduced'));
  expect(lessonStage(s,'a2-routine-grammar')).toBe('introduced');
  expect(s.lessons['a2-routine-grammar']?.status).toBe('learning');
 });
 test('one review never masters an item', () => { expect(lessonStage(recordLessonEvidence(EMPTY_LEARNING_STATE,evidence('reviewed',100)),'a2-routine-grammar')).toBe('reviewed'); });
 test('mastery needs two successful assessments on separate days, not repeated clicks', () => {
  let s=recordLessonEvidence(EMPTY_LEARNING_STATE,evidence('assessed',80));
  s=recordLessonEvidence(s,evidence('assessed',100));
  expect(lessonStage(s,'a2-routine-grammar')).toBe('assessed');
  s=recordLessonEvidence(s,evidence('assessed',80,10));
  expect(lessonStage(s,'a2-routine-grammar')).toBe('mastered');
 });
 test('an empty record cannot advance or contain mastered lessons',()=> { expect(levelRequirements(EMPTY_LEARNING_STATE,'A2').eligible).toBe(false); expect(levelRequirements(EMPTY_LEARNING_STATE,'A2').mastered).toBe(0); });
 test('weak topics are recommended from saved performance',()=> {
  const s=recordLessonEvidence(EMPTY_LEARNING_STATE,{ ...evidence('assessed',20),lessonId:'b1-perfect-grammar' });
  expect(revisionLessons(s).map(l=>l.id)).toContain('b1-perfect-grammar');
  expect(nextLearningTask(s).lessonId).toBe('b1-perfect-grammar');
 });
 test('reviews save response, outcome, and next schedule without losing words',()=> {
  const before=addVocabularyWord(EMPTY_LEARNING_STATE,{term:'evidence',definition:'supporting facts'},new Date('2026-12-09T12:00:00Z'));
  const id=before.vocabulary[0]?.id;
  if(!id) throw new Error('Missing fixture word');
  const after=reviewWithHistory(before,id,'again','proof',new Date('2026-12-09T12:00:00Z'));
  expect(after.reviewRecords[0]?.response).toBe('proof'); expect(after.reviewRecords[0]?.outcome).toBe('retry');
  expect(after.reviewRecords[0]?.nextReviewAt).toBe('2026-12-09T12:00:00.000Z'); expect(after.vocabulary).toHaveLength(1);
 });
 test('legacy progress is preserved while new records initialize empty',()=> {
  const s=normalizeLearningState({activities:[{id:'old-log'}],lessons:{legacy:{lessonId:'legacy',status:'completed'}}});
  expect(s.activities[0]?.id).toBe('old-log'); expect(s.lessons['legacy']?.status).toBe('completed'); expect(s.lessonEvidence).toEqual([]);
 });
 test('daily review limit counts reviews already completed today',()=> {
  const now=new Date('2026-12-09T12:00:00Z');
  let s=addVocabularyWord({...EMPTY_LEARNING_STATE,reviewSettings:{dailyLimit:1}},{term:'routine',definition:'usual sequence'},now);
  const id=s.vocabulary[0]?.id;if(!id)throw new Error('Missing word');
  expect(vocabularyReviewQueue(s,now)).toHaveLength(1);
  s=reviewWithHistory(s,id,'again','sequence',now);
  expect(vocabularyReviewQueue(s,now)).toHaveLength(0);
 });
 test('immersion stays planned until confirmed and completion cannot duplicate a log',()=> {
  const s={...EMPTY_LEARNING_STATE,resources:[{id:'r1',title:'My article',url:'',level:'A2' as const,type:'Reading' as const,minutes:20,completed:false,notes:'Read it',vocabulary:'',createdAt:'2026-12-09T12:00:00Z'}]};
  expect(s.activities).toHaveLength(0);
  const complete=completeImmersion(s,'r1');
  expect(complete.resources[0]?.completed).toBe(true);expect(complete.activities[0]?.minutes).toBe(20);
  expect(completeImmersion(complete,'r1').activities).toHaveLength(1);
 });
 test('a level gate opens only with assessed lessons, objective mastery, checkpoints and subjective practice',()=> {
  let s=EMPTY_LEARNING_STATE;
  for(const lesson of ALL_LESSONS.filter(l=>l.level==='A2')){
   const objectivelyScored=Boolean(lessonWorkspace(lesson.id,s)?.questions.length);
   for(const day of [9,10])s=recordLessonEvidence(s,{...evidence('assessed',objectivelyScored?80:undefined,day),lessonId:lesson.id});
  }
  s={...s,assessments:[9,10].map(day=>({id:`checkpoint-${day}`,assessmentId:'checkpoint-A2',title:'Mixed',level:'A2' as const,skill:'grammar' as const,score:80,maxScore:100,answers:{},completedAt:`2026-12-${day.toString().padStart(2,'0')}T12:00:00Z`})),activities:['speaking','writing','pronunciation'].map(skill=>({id:skill,skill:skill as 'speaking'|'writing'|'pronunciation',level:'A2' as const,title:skill,minutes:10,completedAt:'2026-12-10T12:00:00Z',selfAssessment:3}))};
  expect(levelRequirements(s,'A2').eligible).toBe(true);
  expect(levelRequirements({...s,activities:[]},'A2').eligible).toBe(false);
  expect(levelRequirements({...s,assessments:s.assessments.slice(0,1)},'A2').eligible).toBe(false);
  expect(lessonStage(s,'a2-routine-speaking')).not.toBe('mastered');
 });
 test('every level has unique concrete assessment questions',()=> {
  for(const level of ['A2','B1','B2','C1'] as const){const q=checkpointQuestions(level,'mixed');expect(q.length).toBeGreaterThan(5);expect(new Set(q.map(x=>x.id)).size).toBe(q.length);}
 });
});
