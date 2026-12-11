import { z } from 'zod';
const metric = z.number().finite().min(0).max(1_000_000);
export const englishAssistantInput = z.object({
  message: z.string().trim().min(1, 'Write a message for Violet.').max(4000, 'Keep your message under 4,000 characters.'),
  level: z.enum(['A2','B1','B2','C1']),
  history: z.array(z.object({ role: z.enum(['user','assistant']), content: z.string().max(4000) })).max(8),
  learningContext: z.object({ dailyTargetMinutes: metric, weeklyTargetMinutes: metric, weeklyMinutes: metric, currentStreak: metric, vocabularyTotal: metric, vocabularyDue: metric, grammarMastered: metric, grammarNeedsRevision: metric, recentActivities: z.array(z.string().max(500)).max(10), skillMinutes: z.record(metric) }),
});
export type EnglishAssistantRequest = z.infer<typeof englishAssistantInput>;
export type EnglishAssistantMessage = EnglishAssistantRequest['history'][number];
