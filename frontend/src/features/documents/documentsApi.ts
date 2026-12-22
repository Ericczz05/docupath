import { api } from '../../lib/api';
import { extractFilename, triggerBlobDownload } from '../../lib/download';
import type { DocumentItem } from './types';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_CONVERT_BYTES = 500 * 1024 * 1024;
export type TranslationDirection = 'vi-en' | 'en-vi';

function validateLocalFileWithLimit(file: File, maxBytes: number, maxLabel: string): string | null {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
    return 'Chỉ hỗ trợ tệp định dạng .pdf và .docx.';
  }
  if (file.size === 0) {
    return 'Tệp rỗng, không thể xử lý.';
  }
  if (file.size > maxBytes) {
    return `Kích thước tệp vượt quá giới hạn tối đa ${maxLabel}.`;
  }
  return null;
}

export function validateLocalDocumentFile(file: File): string | null {
  return validateLocalFileWithLimit(file, MAX_UPLOAD_BYTES, '15MB');
}

export function validateLocalConvertFile(file: File): string | null {
  return validateLocalFileWithLimit(file, MAX_CONVERT_BYTES, '500MB');
}

export async function listDocuments(): Promise<DocumentItem[]> {
  const { data } = await api.get<DocumentItem[]>('/documents');
  return data;
}

export async function uploadDocument(file: File): Promise<DocumentItem> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<DocumentItem>('/documents/upload', formData, {
    headers: { 'Content-Type': undefined },
  });
  return data;
}

export async function downloadDocument(doc: DocumentItem): Promise<void> {
  const response = await api.get<Blob>(`/documents/${doc.id}/download`, {
    responseType: 'blob',
  });
  const filename = extractFilename(response.headers['content-disposition'], doc.originalName);
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}

export async function deleteDocument(id: string): Promise<void> {
  await api.delete(`/documents/${id}`);
}

export async function convertStoredDocument(doc: DocumentItem, preserveLayout: boolean): Promise<void> {
  const endpoint = doc.fileType === 'PDF' ? '/converter/pdf-to-docx' : '/converter/docx-to-pdf';
  const targetExt = doc.fileType === 'PDF' ? '.docx' : '.pdf';
  const fallbackName = doc.originalName.replace(/\.[^.]+$/, '') + targetExt;

  const response = await api.post<Blob>(endpoint, null, {
    params: { documentId: doc.id, preserveLayout: doc.fileType === 'PDF' ? preserveLayout : undefined },
    responseType: 'blob',
  });
  const filename = extractFilename(response.headers['content-disposition'], fallbackName);
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}

export async function convertLocalFile(file: File, preserveLayout: boolean): Promise<void> {
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const endpoint = isPdf ? '/converter/pdf-to-docx' : '/converter/docx-to-pdf';
  const targetExt = isPdf ? '.docx' : '.pdf';
  const fallbackName = file.name.replace(/\.[^.]+$/, '') + targetExt;

  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<Blob>(endpoint, formData, {
    params: isPdf ? { preserveLayout } : undefined,
    headers: { 'Content-Type': undefined },
    responseType: 'blob',
  });
  const filename = extractFilename(response.headers['content-disposition'], fallbackName);
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}

export async function translateLocalFile(file: File, direction: TranslationDirection): Promise<void> {
  const [sourceLang, targetLang] = direction.split('-');
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<Blob>('/converter/translate', formData, {
    params: { sourceLang, targetLang },
    headers: { 'Content-Type': undefined },
    responseType: 'blob',
  });
  const extension = file.name.match(/\.[^.]+$/)?.[0] ?? '';
  const baseName = file.name.slice(0, file.name.length - extension.length);
  const filename = extractFilename(
    response.headers['content-disposition'],
    `${baseName}-${targetLang}${extension}`,
  );
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}
