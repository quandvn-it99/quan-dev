import type { GrammarUnit, StructurePattern } from '../../content/contentTypes';

// Small, made-up content for the grammar page tests, so they do not depend on the real grammar.json/structures.json.

export const A1_UNIT_1: GrammarUnit = {
  id: 'a1-unit-1',
  level: 'a1',
  order: 1,
  title: 'To be: am, is, are',
  summaryVi: 'Động từ to be để giới thiệu bản thân.',
  points: [
    {
      ruleVi: 'I đi với am; he, she, it đi với is.',
      examples: [
        { en: 'I am a developer.', vi: 'Tôi là lập trình viên.' },
        { en: 'She is not at home.', vi: 'Cô ấy không có ở nhà.' },
      ],
    },
    {
      ruleVi: 'Câu hỏi: đảo to be lên trước chủ ngữ.',
      examples: [{ en: 'Are you ready?', vi: 'Bạn sẵn sàng chưa?' }],
    },
  ],
};

export const A1_UNIT_2: GrammarUnit = {
  id: 'a1-unit-2',
  level: 'a1',
  order: 2,
  title: 'Present simple',
  summaryVi: 'Thì hiện tại đơn nói về thói quen.',
  points: [
    {
      ruleVi: 'Với he, she, it thêm -s hoặc -es.',
      examples: [{ en: 'He studies English every night.', vi: 'Anh ấy học tiếng Anh mỗi tối.' }],
    },
  ],
};

/** A unit whose rules are not written yet: the unit page must say so instead of showing nothing. */
export const A2_EMPTY_UNIT: GrammarUnit = {
  id: 'a2-unit-1',
  level: 'a2',
  order: 1,
  title: 'Past simple',
  summaryVi: 'Thì quá khứ đơn.',
  points: [],
};

export const B1_UNIT_1: GrammarUnit = {
  id: 'b1-unit-1',
  level: 'b1',
  order: 1,
  title: 'Present perfect',
  summaryVi: 'Thì hiện tại hoàn thành.',
  points: [
    {
      ruleVi: 'Have/has + V3.',
      examples: [{ en: 'I have lived here for two years.', vi: 'Tôi đã sống ở đây hai năm.' }],
    },
  ],
};

/** Out of learning order on purpose (unit 2 before unit 1); B2 and C1 have no unit. */
export const TEST_UNITS: GrammarUnit[] = [A1_UNIT_2, B1_UNIT_1, A1_UNIT_1, A2_EMPTY_UNIT];

export const ENJOY_PATTERN: StructurePattern = {
  id: 'ving-enjoy',
  level: 'a2',
  form: 'verb-ing',
  trigger: 'enjoy',
  pattern: 'enjoy + V-ing',
  example: { en: 'I enjoy reading at night.', vi: 'Tôi thích đọc sách vào ban đêm.' },
  noteVi: 'Enjoy luôn theo sau bằng V-ing.',
};

export const WANT_PATTERN: StructurePattern = {
  id: 'tov-want',
  level: 'a1',
  form: 'to-verb',
  trigger: 'want',
  pattern: 'want + to V',
  example: { en: 'I want to learn English.', vi: 'Tôi muốn học tiếng Anh.' },
  noteVi: 'Want đi với to V.',
};

export const GOOD_AT_PATTERN: StructurePattern = {
  id: 'prep-good-at',
  level: 'a2',
  form: 'preposition',
  trigger: 'good',
  pattern: 'good at + V-ing',
  example: { en: 'She is good at drawing.', vi: 'Cô ấy giỏi vẽ.' },
  noteVi: 'Giới từ at đi sau good.',
};

export const TEST_PATTERNS: StructurePattern[] = [ENJOY_PATTERN, WANT_PATTERN, GOOD_AT_PATTERN];
