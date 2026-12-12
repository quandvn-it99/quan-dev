import type { GrammarUnit, Question, StructurePattern, VocabularyWord } from './contentTypes';

// The only place that knows where learning content comes from (like a repository in C#), same idea as
// `getProfile` in apps/web.
// Today: bundled JSON, loaded lazily so each file is its own chunk and arrives asynchronously, like an HTTP response.
// Phase 3: replace each body with a fetch to the API; callers stay unchanged.
//
// TypeScript reads a JSON value like "a1" or "multiple-choice" as plain `string`, so the data cannot be checked
// against the unions in contentTypes.ts at compile time. The `as` below narrows it, and `contentData.test.ts` checks
// the real values (levels, kinds, answers). Add a field in both contentTypes.ts and the JSON files together.

export async function getVocabulary(): Promise<VocabularyWord[]> {
  return (await import('./data/vocabulary.json')).default as VocabularyWord[];
}

export async function getGrammarUnits(): Promise<GrammarUnit[]> {
  return (await import('./data/grammar.json')).default as GrammarUnit[];
}

export async function getStructurePatterns(): Promise<StructurePattern[]> {
  return (await import('./data/structures.json')).default as StructurePattern[];
}

export async function getQuestions(): Promise<Question[]> {
  return (await import('./data/questions.json')).default as Question[];
}
