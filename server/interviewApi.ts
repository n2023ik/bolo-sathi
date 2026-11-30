import express from 'express';
import { generateInterviewFeedback, isInterviewRequest } from './interviewFeedback.ts';
import { generateCareerReply, isCareerChatInput, type CareerChatConfig } from './careerChat.ts';

export function interviewApi(
  apiKey: string | undefined,
  model = 'gpt-4o-mini',
  careerConfig?: CareerChatConfig,
) {
  const app = express();
  const chatConfig = careerConfig ?? (apiKey ? { apiKey, model } : undefined);
  app.post('/api/career-chat', express.json({ limit: '48kb' }), async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCareerChatInput(req.body)) {
      res.status(400).json({ error: 'Invalid career chat request' });
      return;
    }
    if (!chatConfig) {
      res.status(503).json({ error: 'Career chat unavailable' });
      return;
    }
    try {
      res.json({ reply: await generateCareerReply(req.body, chatConfig) });
    } catch {
      res.status(502).json({ error: 'Career chat unavailable' });
    }
  });
  app.post('/api/interview-feedback', express.json({ limit: '16kb' }), async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isInterviewRequest(req.body)) {
      res.status(400).json({ error: 'Invalid interview request' });
      return;
    }
    if (!apiKey) {
      res.status(503).json({ error: 'AI coaching is unavailable' });
      return;
    }
    const { question, answer, language } = req.body;
    try {
      const feedback = await generateInterviewFeedback({ question, answer, language }, { apiKey, model });
      res.json(feedback);
    } catch {
      res.status(502).json({ error: 'AI coaching is unavailable' });
    }
  });
  return app;
}
