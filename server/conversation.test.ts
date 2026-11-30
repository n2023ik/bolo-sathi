import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyProfile, profileExtractor } from '../src/services/extractor.ts';
import { generateCareerReply } from './careerChat.ts';
import { displayTranscript } from '../src/services/transcriptDisplay.ts';

test('renders Devanagari voice transcripts in Roman Hinglish while preserving mixed text', () => {
  assert.equal(displayTranscript('नितिन बंद कर दो।', 'hinglish'), 'nitin band kar do.');
  assert.equal(displayTranscript('मम्मी B.Tech १२', 'hinglish'), 'mammi B.Tech 12');
  assert.equal(displayTranscript('नितिन बंद कर दो।', 'hi'), 'नितिन बंद कर दो।');
});

test('extracts B.Tech from a Hindi speech transcript and follows selected Hinglish', () => {
  const result = profileExtractor.extract('किंडली आई एम परस्पर बीटेक', createEmptyProfile(), 0.85, 'hinglish');
  assert.equal(result.updatedProfile.qualification.value, 'btech');
  assert.equal(result.detectedLanguage, 'hinglish');
  assert.doesNotMatch(result.nextMissingQuestion ?? '', /आपकी पढ़ाई/);
});

test('responds to a greeting in Roman Hinglish without asking for a qualification', () => {
  const result = profileExtractor.extract('हेलो', createEmptyProfile(), 1, 'hinglish');
  assert.equal(result.nextMissingQuestion, null);
  assert.match(result.readbackSummary, /Namaste/i);
});

test('requests a Roman Hinglish answer and sends previous turns to OpenAI', async () => {
  const turns = [
    { role: 'user', text: 'Hello' },
    { role: 'assistant', text: 'Namaste!' },
    { role: 'user', text: 'मैं बीटेक कर रहा हूँ' },
  ] as const;
  const fakeFetch: typeof fetch = async (_url, init) => {
    const { messages } = JSON.parse(String(init?.body));
    assert.match(messages[0].content, /Hinglish in Roman Latin letters/);
    assert.deepEqual(messages.slice(1), turns.map(({ role, text }) => ({ role, content: text })));
    return Response.json({ choices: [{ message: { content: 'Aap B.Tech kar rahe hain. Kaunsi branch hai?' } }] });
  };
  assert.match(await generateCareerReply(
    { language: 'hinglish', turns: [...turns], qualification: 'btech' },
    { apiKey: 'test-key', model: 'test-model' },
    fakeFetch,
  ), /B.Tech/);
});

test('rejects a Devanagari reply in Roman Hinglish mode', async () => {
  await assert.rejects(generateCareerReply(
    { language: 'hinglish', turns: [{ role: 'user', text: 'Namaste' }] },
    { apiKey: 'test-key', model: 'test-model' },
    async () => Response.json({ choices: [{ message: { content: 'नमस्ते!' } }] }),
  ), /Invalid career chat reply/);
});

test('uses the Groq endpoint and request format when Groq is configured', async () => {
  const fakeFetch: typeof fetch = async (url, init) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer test-groq-key');
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, 'openai/gpt-oss-120b');
    assert.equal('store' in body, false);
    return Response.json({ choices: [{ message: { content: 'Namaste! Kaise help karun?' } }] });
  };
  assert.equal(await generateCareerReply(
    { language: 'hinglish', turns: [{ role: 'user', text: 'Hello' }] },
    { provider: 'groq', apiKey: 'test-groq-key', model: 'openai/gpt-oss-120b' },
    fakeFetch,
  ), 'Namaste! Kaise help karun?');
});

test('asks about the field first for the broad internship voice request', async () => {
  const input = {
    language: 'hinglish',
    turns: [{ role: 'user', text: 'आई वांट टू नो अबाउट इंटर्नशिप' }],
  } as const;
  const noFetch: typeof fetch = async () => { throw new Error('Expected a guided opening'); };
  const config = { apiKey: 'test-key', model: 'test-model' };
  const first = await generateCareerReply({ ...input, turns: [...input.turns] }, config, noFetch);
  assert.match(first, /kis field/);
  assert.equal(first.split('?').length, 2);
  const knownField = await generateCareerReply(
    { ...input, turns: [...input.turns], field: 'Computer Science' }, config, noFetch,
  );
  assert.match(knownField, /city.*remote/);
});
