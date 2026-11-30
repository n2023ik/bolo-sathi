import assert from 'node:assert/strict';
import test from 'node:test';
import { generateInterviewFeedback } from './interviewFeedback.ts';

const feedback = { clarity: 'Clear', relevance: 'Relevant', structure: 'Focused', encouragement: 'Keep practicing' };

test('sends the requested language and transcript to OpenAI and returns validated feedback', async () => {
  const fakeFetch: typeof fetch = async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer test-key');
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, 'test-model');
    assert.equal(body.store, false);
    assert.deepEqual(JSON.parse(body.messages[1].content), { question: 'Tell me about a project', answer: 'I built a website', language: 'hinglish' });
    return Response.json({ choices: [{ message: { content: JSON.stringify(feedback) } }] });
  };
  assert.deepEqual(await generateInterviewFeedback(
    { question: 'Tell me about a project', answer: 'I built a website', language: 'hinglish' },
    { apiKey: 'test-key', model: 'test-model' },
    fakeFetch,
  ), feedback);
});

test('rejects incomplete model feedback so the app can use its local coach', async () => {
  const fakeFetch: typeof fetch = async () => Response.json({ choices: [{ message: { content: '{"clarity":"Clear"}' } }] });
  await assert.rejects(generateInterviewFeedback(
    { question: 'Question', answer: 'Answer', language: 'en' },
    { apiKey: 'test-key', model: 'test-model' },
    fakeFetch,
  ), /Invalid interview feedback/);
});
