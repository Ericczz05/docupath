export type DocumentFileType = 'PDF' | 'DOCX';
export type DocumentStatus = 'UPLOADED' | 'EXTRACTED' | 'FAILED';

export interface DocumentItem {
  id: string;
  originalName: string;
  fileType: DocumentFileType;
  fileSize: number;
  status: DocumentStatus;
  extractedCharCount: number;
  createdAt: string;
}
