import { api } from '../../lib/api';
import { extractFilename, triggerBlobDownload } from '../../lib/download';
import type { ModuleToggleResponse, RoadmapDetail, RoadmapSummary } from './types';

export async function listRoadmaps(): Promise<RoadmapSummary[]> {
  const { data } = await api.get<RoadmapSummary[]>('/roadmaps');
  return data;
}

export async function getRoadmap(id: string): Promise<RoadmapDetail> {
  const { data } = await api.get<RoadmapDetail>(`/roadmaps/${id}`);
  return data;
}

export async function toggleRoadmapModule(moduleId: string): Promise<ModuleToggleResponse> {
  const { data } = await api.patch<ModuleToggleResponse>(`/roadmaps/modules/${moduleId}/toggle`);
  return data;
}

export async function exportRoadmap(
  roadmapId: string,
  title: string,
  format: 'pdf' | 'docx',
): Promise<void> {
  const response = await api.get<Blob>(`/roadmaps/${roadmapId}/export`, {
    params: { format },
    responseType: 'blob',
  });
  const filename = extractFilename(
    response.headers['content-disposition'],
    `${title}.${format}`,
  );
  triggerBlobDownload(response.data, response.headers['content-type'], filename);
}

export async function deleteRoadmap(id: string): Promise<void> {
  await api.delete(`/roadmaps/${id}`);
}
