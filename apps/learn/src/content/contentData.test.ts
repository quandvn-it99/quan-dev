import { describe, expect, it } from 'vitest';
import { getGrammarUnits, getQuestions, getStructurePatterns, getVocabulary } from './contentApi';
import {
  CEFR_LEVELS,
  FILL_IN_BLANK,
  PARTS_OF_SPEECH,
  QUESTION_SKILLS,
  STRUCTURE_FORMS,
  type CefrLevel,
  type ExampleSentence,
} from './contentTypes';

// Every level needs at least this many units, numbered 1, 2, 3… without gaps.
const MIN_UNITS_PER_LEVEL = 3;

function findDuplicates(values: readonly string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

function expectNoDuplicateIds(items: readonly { id: string }[]): void {
  expect(findDuplicates(items.map((item) => item.id))).toEqual([]);
}

function expectFilled(label: string, value: string): void {
  expect(value.trim(), `${label} is empty`).not.toBe('');
}

function expectExample(label: string, example: ExampleSentence): void {
  expectFilled(`${label}.en`, example.en);
  expectFilled(`${label}.vi`, example.vi);
}

function countAtLevel(items: readonly { level: CefrLevel }[], level: CefrLevel): number {
  return items.filter((item) => item.level === level).length;
}

describe('vocabulary', () => {
  it('has unique ids, valid levels and parts of speech, and filled text', async () => {
    const words = await getVocabulary();

    expect(words.length).toBeGreaterThanOrEqual(50);
    expectNoDuplicateIds(words);
    for (const word of words) {
      expect(CEFR_LEVELS, word.id).toContain(word.level);
      expect(PARTS_OF_SPEECH, word.id).toContain(word.partOfSpeech);
      expectFilled(`${word.id}.word`, word.word);
      expectFilled(`${word.id}.meaningVi`, word.meaningVi);
      expectExample(`${word.id}.example`, word.example);
    }
  });

  it('has no word written twice', async () => {
    const words = await getVocabulary();

    expect(findDuplicates(words.map((word) => word.word.toLowerCase()))).toEqual([]);
  });

  it('has words for every level', async () => {
    const words = await getVocabulary();

    for (const level of CEFR_LEVELS) {
      expect(countAtLevel(words, level), level).toBeGreaterThan(0);
    }
  });

  // Checks that the example really teaches this word (not a typo or a copy-paste from another entry). It compares
  // plain text, so an entry whose example uses an inflected form that does not contain the word (go → went) fails:
  // then loosen this check for that entry on purpose.
  it('uses the word itself in its example sentence', async () => {
    const words = await getVocabulary();

    for (const word of words) {
      expect(word.example.en.toLowerCase(), word.id).toContain(word.word.toLowerCase());
    }
  });
});

describe('grammar units', () => {
  it('has unique ids and valid levels', async () => {
    const units = await getGrammarUnits();

    expectNoDuplicateIds(units);
    for (const unit of units) {
      expect(CEFR_LEVELS, unit.id).toContain(unit.level);
    }
  });

  it.each(CEFR_LEVELS)(
    'has enough units for level %s, numbered from 1 without gaps',
    async (level) => {
      const units = (await getGrammarUnits()).filter((unit) => unit.level === level);

      expect(units.length).toBeGreaterThanOrEqual(MIN_UNITS_PER_LEVEL);
      expect(units.map((unit) => unit.order).sort((a, b) => a - b)).toEqual(
        units.map((_, index) => index + 1),
      );
      for (const unit of units) {
        expect(unit.id).toBe(`${level}-unit-${String(unit.order)}`);
      }
    },
  );

  it('has a title, a summary and at least one point with examples in every unit', async () => {
    const units = await getGrammarUnits();

    for (const unit of units) {
      expectFilled(`${unit.id}.title`, unit.title);
      expectFilled(`${unit.id}.summaryVi`, unit.summaryVi);
      expect(unit.points.length, unit.id).toBeGreaterThan(0);
      for (const [pointIndex, point] of unit.points.entries()) {
        expectFilled(`${unit.id}.points[${String(pointIndex)}].ruleVi`, point.ruleVi);
        expect(point.examples.length, `${unit.id}.points[${String(pointIndex)}]`).toBeGreaterThan(
          0,
        );
        for (const [exampleIndex, example] of point.examples.entries()) {
          expectExample(
            `${unit.id}.points[${String(pointIndex)}].examples[${String(exampleIndex)}]`,
            example,
          );
        }
      }
    }
  });
});

describe('structure patterns', () => {
  it('has unique ids, valid levels and forms, and filled text', async () => {
    const patterns = await getStructurePatterns();

    expectNoDuplicateIds(patterns);
    for (const pattern of patterns) {
      expect(CEFR_LEVELS, pattern.id).toContain(pattern.level);
      expect(STRUCTURE_FORMS, pattern.id).toContain(pattern.form);
      expect(typeof pattern.trigger, `${pattern.id}.trigger`).toBe('string');
      expectFilled(`${pattern.id}.trigger`, pattern.trigger);
      expect(typeof pattern.example.en, `${pattern.id}.example.en`).toBe('string');
      expectFilled(`${pattern.id}.pattern`, pattern.pattern);
      expectFilled(`${pattern.id}.noteVi`, pattern.noteVi);
      expectExample(`${pattern.id}.example`, pattern.example);
    }
  });

  // Same idea as the vocabulary check: the example must contain the word that decides the pattern.
  it('uses the trigger word in its example sentence', async () => {
    const patterns = await getStructurePatterns();

    for (const pattern of patterns) {
      expect(pattern.example.en.toLowerCase(), pattern.id).toContain(pattern.trigger.toLowerCase());
    }
  });

  it.each(STRUCTURE_FORMS)('has patterns for form %s', async (form) => {
    const patterns = await getStructurePatterns();

    expect(patterns.filter((pattern) => pattern.form === form).length).toBeGreaterThan(0);
  });
});

describe('questions', () => {
  it('has unique ids, valid levels and skills, and an explanation', async () => {
    const questions = await getQuestions();

    expect(questions.length).toBeGreaterThanOrEqual(30);
    expectNoDuplicateIds(questions);
    for (const question of questions) {
      expect(CEFR_LEVELS, question.id).toContain(question.level);
      expect(QUESTION_SKILLS, question.id).toContain(question.skill);
      expectFilled(`${question.id}.explanationVi`, question.explanationVi);
    }
  });

  it('has every kind and every level', async () => {
    const questions = await getQuestions();

    expect(new Set(questions.map((question) => question.kind))).toEqual(
      new Set(['multiple-choice', 'fill-in', 'sentence-order']),
    );
    for (const level of CEFR_LEVELS) {
      expect(countAtLevel(questions, level), level).toBeGreaterThan(0);
    }
  });

  it('gives every question a valid answer', async () => {
    const questions = await getQuestions();

    for (const question of questions) {
      switch (question.kind) {
        case 'multiple-choice': {
          expectFilled(`${question.id}.prompt`, question.prompt);
          expect(Array.isArray(question.options), `${question.id} options`).toBe(true);
          expect(
            question.options.every((option) => typeof option === 'string'),
            `${question.id} options must be strings`,
          ).toBe(true);
          expect(question.options.length, `${question.id} options`).toBeGreaterThanOrEqual(3);
          expect(findDuplicates(question.options), `${question.id} repeats an option`).toEqual([]);
          for (const option of question.options) {
            expectFilled(`${question.id} option`, option);
          }
          expect(Number.isInteger(question.answerIndex), `${question.id} answerIndex`).toBe(true);
          expect(question.answerIndex, `${question.id} answerIndex`).toBeGreaterThanOrEqual(0);
          expect(question.answerIndex, `${question.id} answerIndex`).toBeLessThan(
            question.options.length,
          );
          break;
        }
        case 'fill-in': {
          expect(question.prompt.split(FILL_IN_BLANK).length - 1, `${question.id} blanks`).toBe(1);
          expect(Array.isArray(question.acceptedAnswers), `${question.id} acceptedAnswers`).toBe(
            true,
          );
          expect(
            question.acceptedAnswers.every((answer) => typeof answer === 'string'),
            `${question.id} acceptedAnswers must be strings`,
          ).toBe(true);
          expect(question.acceptedAnswers.length, `${question.id} acceptedAnswers`).toBeGreaterThan(
            0,
          );
          for (const answer of question.acceptedAnswers) {
            expectFilled(`${question.id} accepted answer`, answer);
            expect(answer, `${question.id}: answer has stray spaces`).toBe(answer.trim());
          }
          break;
        }
        case 'sentence-order': {
          expectFilled(`${question.id}.promptVi`, question.promptVi);
          expect(question.correctWords.length, `${question.id} words`).toBeGreaterThanOrEqual(4);
          for (const word of question.correctWords) {
            expect(word, `${question.id}: words must be single and trimmed`).toMatch(/^\S+$/);
          }
          break;
        }
      }
    }
  });
});
