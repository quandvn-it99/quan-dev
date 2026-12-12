// Shapes of the learning content in `content/data/*.json` (like DTOs in C#).
// English is the language being learned, so words, examples and answers are English; explanations for the
// learner are Vietnamese and carry the `Vi` suffix. UI labels are not here, they live in `i18n/locales`.
//
// JSON files are typed loosely by TypeScript (a value like "a1" becomes `string`), so `contentApi.ts` narrows them
// and `contentData.test.ts` checks the real values (levels, kinds, answers).

/** CEFR levels in learning order, like an enum with a fixed sequence. */
export const CEFR_LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

/** An English sentence with its Vietnamese translation. */
export type ExampleSentence = {
  en: string;
  vi: string;
};

// ---------------------------------------------------------------------------------------------------------------
// Vocabulary (flashcards)

export const PARTS_OF_SPEECH = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'phrase',
] as const;
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

export type VocabularyWord = {
  /** Stable key, e.g. `vocab-family`. Later used to store review progress per word. */
  id: string;
  word: string;
  partOfSpeech: PartOfSpeech;
  level: CefrLevel;
  meaningVi: string;
  example: ExampleSentence;
};

// ---------------------------------------------------------------------------------------------------------------
// Grammar, grouped by level and unit

/** One rule inside a unit, explained in Vietnamese with example sentences. */
export type GrammarPoint = {
  ruleVi: string;
  examples: ExampleSentence[];
};

export type GrammarUnit = {
  /** Stable key, e.g. `a1-unit-1`; used in the URL `/grammar/:level/:unit` later. */
  id: string;
  level: CefrLevel;
  /** Position inside the level, starting at 1 with no gaps. */
  order: number;
  title: string;
  summaryVi: string;
  points: GrammarPoint[];
};

// ---------------------------------------------------------------------------------------------------------------
// Structure patterns: what comes after a verb, adjective or preposition (V-ing, to V, bare V, preposition)

export const STRUCTURE_FORMS = ['verb-ing', 'to-verb', 'bare-verb', 'preposition'] as const;
export type StructureForm = (typeof STRUCTURE_FORMS)[number];

export type StructurePattern = {
  id: string;
  level: CefrLevel;
  /** What follows `trigger`: `verb-ing` = enjoy doing, `to-verb` = want to do, `bare-verb` = must do, `preposition` = good at. */
  form: StructureForm;
  /** The word that decides the pattern, e.g. `enjoy`. */
  trigger: string;
  /** The pattern as the learner should remember it, e.g. `enjoy + V-ing`. */
  pattern: string;
  example: ExampleSentence;
  noteVi: string;
};

// ---------------------------------------------------------------------------------------------------------------
// Practice questions (three kinds, told apart by `kind`, like a sealed hierarchy in C#)

export const QUESTION_SKILLS = ['grammar', 'vocabulary', 'structure'] as const;
export type QuestionSkill = (typeof QUESTION_SKILLS)[number];

type QuestionBase = {
  id: string;
  level: CefrLevel;
  /** Used later for per-skill statistics. */
  skill: QuestionSkill;
  /** Shown after the learner answers, whether right or wrong. */
  explanationVi: string;
};

/** Pick one option. `answerIndex` points into `options`. */
export type MultipleChoiceQuestion = QuestionBase & {
  kind: 'multiple-choice';
  prompt: string;
  options: string[];
  answerIndex: number;
};

/** Type the missing word(s). `prompt` contains exactly one `___`; any entry of `acceptedAnswers` is correct. */
export type FillInQuestion = QuestionBase & {
  kind: 'fill-in';
  prompt: string;
  acceptedAnswers: string[];
};

/** Arrange words into a sentence. `correctWords` is the right order; the screen shuffles it. */
export type SentenceOrderQuestion = QuestionBase & {
  kind: 'sentence-order';
  promptVi: string;
  correctWords: string[];
};

export type Question = MultipleChoiceQuestion | FillInQuestion | SentenceOrderQuestion;
export type QuestionKind = Question['kind'];

/** Marks the blank in a fill-in prompt. */
export const FILL_IN_BLANK = '___';
