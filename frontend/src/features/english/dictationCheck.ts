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
 * Các từ đúng được nối theo thứ tự (LCS) trước, sau đó mới xếp các từ sai/thiếu/thừa
 * trong từng khoảng giữa các từ đúng. Nhờ vậy chỉ cần thiếu hoặc gõ thừa một từ,
 * những từ đúng phía sau vẫn được tính đúng.
 */
export function checkDictation(expectedText: string, answer: string): DictationResult {
  const expectedWords = extractEnglishWords(expectedText);
  const typedWords = extractEnglishWords(answer);
  const expected = expectedWords.map(normalizeWord);
  const typed = typedWords.map(normalizeWord);
  const expectedCount = expectedWords.length;
  const typedCount = typedWords.length;

  // Độ dài dãy con chung dài nhất của expected[0..i) và typed[0..j).
  const lcs = Array.from({ length: expectedCount + 1 }, () =>
    Array<number>(typedCount + 1).fill(0));
  for (let i = expectedCount - 1; i >= 0; i--) {
    for (let j = typedCount - 1; j >= 0; j--) {
      lcs[i][j] = expected[i] === typed[j]
        ? lcs[i + 1][j + 1] + 1
        : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const matches: Array<[number, number]> = [];
  let i = 0;
  let j = 0;
  while (i < expectedCount && j < typedCount) {
    if (expected[i] === typed[j]) {
      matches.push([i, j]);
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const words: DictationWordResult[] = expectedWords.map((word) => ({
    expected: word,
    typed: null,
    status: 'missing',
  }));
  const extraWords: string[] = [];

  function fillGap(
    expectedStart: number,
    expectedEnd: number,
    typedStart: number,
    typedEnd: number,
  ) {
    let expectedIndex = expectedStart;
    let typedIndex = typedStart;
    while (expectedIndex < expectedEnd && typedIndex < typedEnd) {
      words[expectedIndex] = {
        expected: expectedWords[expectedIndex],
        typed: typedWords[typedIndex],
        status: 'incorrect',
      };
      expectedIndex++;
      typedIndex++;
    }
    while (typedIndex < typedEnd) {
      extraWords.push(typedWords[typedIndex]);
      typedIndex++;
    }
  }

  let previousExpected = 0;
  let previousTyped = 0;
  for (const [matchExpected, matchTyped] of matches) {
    fillGap(previousExpected, matchExpected, previousTyped, matchTyped);
    words[matchExpected] = {
      expected: expectedWords[matchExpected],
      typed: typedWords[matchTyped],
      status: 'correct',
    };
    previousExpected = matchExpected + 1;
    previousTyped = matchTyped + 1;
  }
  fillGap(previousExpected, expectedCount, previousTyped, typedCount);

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
