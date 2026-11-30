import type { SupportedLanguage } from '../shared/types.ts';

const consonants: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h', ळ: 'l',
};
const nuktaConsonants: Record<string, string> = {
  क: 'q', ख: 'kh', ग: 'gh', ज: 'z', ड: 'r', ढ: 'rh', फ: 'f',
};
const vowels: Record<string, string> = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'i', उ: 'u', ऊ: 'oo', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  ऍ: 'e', ऑ: 'o', 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai',
  'ो': 'o', 'ौ': 'au', 'ॅ': 'e', 'ॉ': 'o',
};
const signs: Record<string, string> = { 'ः': 'h', 'ॐ': 'Om' };

export function displayTranscript(text: string, language: SupportedLanguage): string {
  if (language !== 'hinglish') return text;
  return text.replace(/[।॥]/gu, '.').replace(/[\u0900-\u097f]+/gu, (word) => {
    const letters = Array.from(word.normalize('NFD'));
    const consonantCount = letters.filter((letter) => Object.hasOwn(consonants, letter)).length;
    let roman = '';
    for (let index = 0; index < letters.length; index += 1) {
      const letter = letters[index];
      const next = letters[index + 1];
      if (Object.hasOwn(consonants, letter)) {
        const hasNukta = next === '़';
        roman += (hasNukta ? nuktaConsonants[letter] : undefined) ?? consonants[letter];
        if (hasNukta) index += 1;
        const vowel = letters[index + 1];
        if (!vowel ? consonantCount <= 1 : vowel !== '्' && !Object.hasOwn(vowels, vowel)) roman += 'a';
      } else if (letter === 'ं' || letter === 'ँ') {
        roman += /[पफबभम]/u.test(next ?? '') ? 'm' : 'n';
      } else if (letter >= '०' && letter <= '९') {
        roman += String(letter.charCodeAt(0) - '०'.charCodeAt(0));
      } else {
        roman += vowels[letter] ?? signs[letter] ?? '';
      }
    }
    return roman;
  });
}
