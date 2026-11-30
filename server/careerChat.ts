import type { SupportedLanguage } from '../src/shared/types.ts';

const replyLanguages = {
  en: 'plain Indian English',
  hi: 'Hindi in Devanagari',
  hinglish: 'natural Hinglish in Roman Latin letters only, even if the transcript uses Devanagari',
  mr: 'Marathi in Devanagari',
  ta: 'Tamil',
} satisfies Record<SupportedLanguage, string>;

interface Turn {
  role: 'user' | 'assistant';
  text: string;
}

export interface CareerChatInput {
  language: SupportedLanguage;
  turns: Turn[];
  qualification?: string;
  field?: string;
  suggestions?: { title: string; category: string; needsDetails: boolean }[];
}

export interface CareerChatConfig {
  apiKey: string;
  model: string;
  provider?: 'openai' | 'groq';
}

export function isCareerChatInput(value: unknown): value is CareerChatInput {
  if (!value || typeof value !== 'object') return false;
  const { language, turns, qualification, field, suggestions } = value as Partial<CareerChatInput>;
  return typeof language === 'string' && Object.hasOwn(replyLanguages, language) &&
    (qualification === undefined || (typeof qualification === 'string' && qualification.length <= 40)) &&
    (field === undefined || (typeof field === 'string' && field.length <= 80)) &&
    (suggestions === undefined || (Array.isArray(suggestions) && suggestions.length <= 8 &&
      suggestions.every((item) => item && typeof item.title === 'string' && item.title.length <= 160 &&
        ['job', 'internship', 'apprenticeship', 'scholarship'].includes(item.category) &&
        typeof item.needsDetails === 'boolean'))) &&
    Array.isArray(turns) && turns.length > 0 && turns.length <= 7 &&
    turns.at(-1)?.role === 'user' &&
    turns.every((turn) => turn && (turn.role === 'user' || turn.role === 'assistant') &&
      typeof turn.text === 'string' && turn.text.trim().length > 0 && turn.text.length <= 1500);
}

export async function generateCareerReply(
  input: CareerChatInput,
  config: CareerChatConfig,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const latest = input.turns.at(-1)?.text.trim() ?? '';
  const broadInternshipQuestion = /^(?:internship|इंटर्नशिप|(?:i )?(?:want|would like) to (?:know|learn) about internships?|आई वांट टू नो अबाउट इंटर्नशिप|internship ke baare mein (?:batao|batayein))[.!?।\s]*$/iu.test(latest);
  const fieldQuestion = 'Haan, chaliye shuru karte hain. Aap kis field mein internship dhoondh rahe hain?';
  const previous = input.turns.at(-2);
  if (input.language === 'hinglish') {
    if (input.field && (broadInternshipQuestion ||
      (previous?.role === 'assistant' && previous.text === fieldQuestion && !latest.includes('?')))) {
      return 'Chaliye aapke field ki internships dekhte hain. Aap kisi particular city mein dhoondh rahe hain ya remote chalega?';
    }
    if (broadInternshipQuestion) return fieldQuestion;
  }
  const groq = config.provider === 'groq';
  const endpoint = groq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const response = await fetcher(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      model: config.model,
      ...(groq ? {} : { store: false }),
      max_completion_tokens: groq ? 1024 : 300,
      messages: [
        {
          role: 'system',
          content: [
            `You are BolSaathi, a warm career guide for Indian students. Reply in ${replyLanguages[input.language]}.`,
            'Sound like one person in a voice conversation. Use simple everyday words and a consistent, respectful tone. In Hinglish, use aap and avoid forms like sakta/sakti.',
            'Use at most two short sentences and 35 words. Plain spoken text only. Never use headings, numbered steps, Markdown, emoji or a list of websites.',
            'For a broad request, acknowledge it briefly and ask one specific question to learn what the student needs. For internships, ask about their field first if unknown, then location or remote preference on a later turn if useful. For scholarships, start with their current course if unknown.',
            'When the student answers, use what they said and either ask the next useful question or give one concrete next step. Never ask for details they already gave. When they ask a specific question, answer it directly before any follow-up.',
            'Treat the previous turns as context. Speech recognition can write English sounds in Devanagari, so interpret them by sound. If a word could change the topic entirely, briefly confirm what they meant instead of giving a long redirect. Greet only when the user greets you.',
            `Profile context: ${JSON.stringify({ qualification: input.qualification, field: input.field })}.`,
            `Available demo catalog suggestions: ${JSON.stringify(input.suggestions ?? [])}.`,
            'When asked to suggest opportunities, give one relevant option from the requested category using its exact catalog title and say it is a demo. If the student asks to compare categories, mention up to one demo option per requested category. If needsDetails is true, say eligibility still needs checking. If no option fits, say so and ask one useful question. Point to Matches & Roadmap for details.',
            'Never invent app controls such as a remote filter, listings, eligibility, deadlines or application status, or claim to submit anything. Never ask for government ID or bank details.',
          ].join(' '),
        },
        ...input.turns.map(({ role, text }) => ({ role, content: text })),
      ],
    }),
  });
  if (!response.ok) throw new Error(`Career chat provider returned HTTP ${response.status}`);
  const completion = await response.json();
  const reply = completion.choices?.[0]?.message?.content;
  if (typeof reply !== 'string' || !reply.trim() ||
    (input.language === 'hinglish' && /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(reply))) {
    throw new Error('Invalid career chat reply');
  }
  const lines = reply.trim().split(/\r?\n/).map((line: string) =>
    line.replace(/^\s*(?:#{1,6}\s+|[-*•]\s+|\d+[.)]\s+)/u, '').replace(/[*_`]/g, '').trim(),
  ).filter(Boolean);
  const plain = lines.join(' ');
  if (!plain) throw new Error('Invalid career chat reply');
  if (plain.split(/\s+/).length <= 45 && (plain.match(/[?？]/g)?.length ?? 0) <= 1) return plain;
  const question = plain.match(/[^.!?।]+[?？]/gu)?.[0]?.trim();
  if (question && question.split(/\s+/).length <= 30) return question;
  const firstSentence = plain.match(/^.{1,240}?[!?।]|^.{1,240}?\.(?=\s|$)/u)?.[0];
  return firstSentence ?? plain.split(/\s+/).slice(0, 35).join(' ');
}
