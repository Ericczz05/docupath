import { api } from '../../lib/api';
import { extractFilename, triggerBlobDownload } from '../../lib/download';
import type { QuizDetail, QuizSubmitResponse, QuizSummary } from './types';

export async function listQuizzes(): Promise<QuizSummary[]> {
  const { data } = await api.get<QuizSummary[]>('/quizzes');
  return data;
}

export async function getQuiz(id: string): Promise<QuizDetail> {
  const { data } = await api.get<QuizDetail>(`/quizzes/${id}`);
  return data;
}

export async function generateQuiz(payload: {
  documentId: string;
  moduleId?: string;
  numQuestions: number;
}): Promise<QuizDetail> {
  const { data } = await api.post<QuizDetail>('/quizzes/generate', payload);
  return data;
}

export async function submitQuiz(
  id: string,
  answers: Record<number, number>,
): Promise<QuizSubmitResponse> {
  const { data } = await api.post<QuizSubmitResponse>(`/quizzes/${id}/submit`, { answers });
  return data;
}

export async function exportQuiz(
  id: string,
  title: string,
  format: 'pdf' | 'docx',
): Promise<void> {
  const response = await api.get<Blob>(`/quizzes/${id}/export`, {
    params: { format },
    responseType: 'blob',
  });
  const filename = extractFilename(
    response.headers['content-disposition'],
    `${title}.${format}`,
  );
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}
