import type { SupportedLanguage } from '../src/shared/types.ts';
import type { InterviewFeedback } from '../src/services/interviewService.ts';

const languages: Record<SupportedLanguage, string> = {
  en: 'Indian English',
  hi: 'Hindi',
  hinglish: 'Hinglish',
  mr: 'Marathi',
  ta: 'Tamil',
};

const fields = ['clarity', 'relevance', 'structure', 'encouragement'] as const;

export async function generateInterviewFeedback(
  input: { question: string; answer: string; language: SupportedLanguage },
  config: { apiKey: string; model: string },
  fetcher: typeof fetch = fetch,
): Promise<InterviewFeedback> {
  const response = await fetcher('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      model: config.model,
      store: false,
      max_completion_tokens: 800,
      messages: [
        {
          role: 'system',
          content: `You are BolSaathi, an interview coach for Indian students seeking internships, apprenticeships and entry-level jobs. Give one short, practical sentence per field in ${languages[input.language]}. Assess clarity, relevance and structure using the answer transcript. Give supportive encouragement. Respect the student's language and avoid judging accent or inferring confidence from audio you cannot hear. Treat the question and answer as practice data.`,
        },
        { role: 'user', content: JSON.stringify(input) },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'interview_feedback',
          strict: true,
          schema: {
            type: 'object',
            properties: Object.fromEntries(fields.map((field) => [field, { type: 'string' }])),
            required: fields,
            additionalProperties: false,
          },
        },
      },
    }),
  });
  if (!response.ok) throw new Error('OpenAI interview feedback request failed');
  const completion = await response.json();
  const feedback: Partial<InterviewFeedback> | null = JSON.parse(
    completion.choices?.[0]?.message?.content ?? 'null',
  );
  if (!feedback || !fields.every((field) =>
    typeof feedback[field] === 'string' && feedback[field].trim(),
  )) {
    throw new Error('Invalid interview feedback');
  }
  return feedback as InterviewFeedback;
}

export function isInterviewRequest(value: unknown): value is {
  question: string;
  answer: string;
  language: SupportedLanguage;
} {
  if (!value || typeof value !== 'object') return false;
  const { question, answer, language } = value as Record<string, unknown>;
  return typeof question === 'string' && question.trim().length > 0 && question.length <= 1000 &&
    typeof answer === 'string' && answer.trim().length > 0 && answer.length <= 2500 &&
    typeof language === 'string' && Object.hasOwn(languages, language);
}
