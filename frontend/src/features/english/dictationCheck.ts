const WORD_PATTERN = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;

export type DictationWordStatus = 'correct' | 'incorrect' | 'missing';

export interface DictationWordResult {
  expected: string;
  typed: string | null;
  status: DictationWordStatus;
}

export interface DictationResult {
  words: DictationWordResult[];
  extraWords: string[];
  correct: number;
  total: number;
  typedCount: number;
  perfect: boolean;
}

export function extractEnglishWords(text: string): string[] {
  return text.match(WORD_PATTERN) ?? [];
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[’‘]/g, "'");
}

/**
 * So khớp từng từ của câu người học nhập với câu gốc.
 * Mỗi từ đúng được tính theo giá trị của từ (không phụ thuộc vị trí): ví dụ nhập thiếu
 * một từ thì những từ còn lại vẫn được tính đúng dù bị xô lệch hoặc đảo thứ tự.
 * Chỉ những từ không thể ghép với từ nào trong câu gốc mới bị xếp là sai/thiếu/thừa.
 */
export function checkDictation(expectedText: string, answer: string): DictationResult {
  const expectedWords = extractEnglishWords(expectedText);
  const typedWords = extractEnglishWords(answer);
  const expected = expectedWords.map(normalizeWord);
  const typed = typedWords.map(normalizeWord);
  const expectedCount = expectedWords.length;
  const typedCount = typedWords.length;

  const words: DictationWordResult[] = expectedWords.map((word) => ({
    expected: word,
    typed: null,
    status: 'missing',
  }));

  // Mỗi từ của câu gốc lấy một lượt xuất hiện khớp trong câu đã nhập, ở bất kỳ vị trí nào.
  const remainingTyped = new Map<string, number[]>();
  typed.forEach((word, index) => {
    const indexes = remainingTyped.get(word) ?? [];
    indexes.push(index);
    remainingTyped.set(word, indexes);
  });
  const matchedTypedIndexes = new Set<number>();
  expected.forEach((word, expectedIndex) => {
    const typedIndex = remainingTyped.get(word)?.shift();
    if (typedIndex !== undefined) {
      matchedTypedIndexes.add(typedIndex);
      words[expectedIndex] = {
        expected: expectedWords[expectedIndex],
        typed: typedWords[typedIndex],
        status: 'correct',
      };
    }
  });

  // Từ gõ sai được ghép với từ còn thiếu gần nhất để hiển thị gợi ý; phần dư là từ thừa.
  const unmatchedExpected = words
    .map((word, index) => word.status === 'missing' ? index : -1)
    .filter((index) => index >= 0);
  const unmatchedTyped = typedWords.filter((_, index) => !matchedTypedIndexes.has(index));
  const paired = Math.min(unmatchedExpected.length, unmatchedTyped.length);
  for (let i = 0; i < paired; i++) {
    const expectedIndex = unmatchedExpected[i];
    words[expectedIndex] = {
      expected: expectedWords[expectedIndex],
      typed: unmatchedTyped[i],
      status: 'incorrect',
    };
  }
  const extraWords = unmatchedTyped.slice(paired);

  const correct = words.filter((word) => word.status === 'correct').length;
  return {
    words,
    extraWords,
    correct,
    total: expectedCount,
    typedCount,
    perfect: correct === expectedCount && extraWords.length === 0,
  };
}
