export interface PublicQuestion {
  index: number;
  question: string;
  options: string[];
}

export interface AttemptSummary {
  id: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  submittedAt: string;
}

export interface QuizSummary {
  id: string;
  documentId: string;
  documentName: string;
  moduleId: string | null;
  moduleTitle: string | null;
  title: string;
  totalQuestions: number;
  attemptCount: number;
  latestScore: number | null;
  latestPercentage: number | null;
  createdAt: string;
}

export interface QuizDetail {
  id: string;
  documentId: string;
  documentName: string;
  moduleId: string | null;
  moduleTitle: string | null;
  title: string;
  totalQuestions: number;
  createdAt: string;
  questions: PublicQuestion[];
  attempts: AttemptSummary[];
}

export interface QuestionResult {
  index: number;
  question: string;
  options: string[];
  writtenAnswer: string | null;
  acceptedAnswers: string[] | null;
  selectedIndex: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
  citation: string;
}

export interface QuizSubmitResponse {
  attemptId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  submittedAt: string;
  results: QuestionResult[];
}
