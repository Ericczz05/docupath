export interface RoadmapModule {
  id: string;
  orderIndex: number;
  title: string;
  description: string;
  keyTopics: string[];
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapSummary {
  id: string;
  documentId: string;
  documentName: string;
  title: string;
  summary: string;
  totalEstimatedHours: number;
  totalModules: number;
  completedModules: number;
  progressPercent: number;
  createdAt: string;
}

export interface RoadmapDetail extends RoadmapSummary {
  modules: RoadmapModule[];
}

export interface ModuleToggleResponse {
  roadmapId: string;
  module: RoadmapModule;
  totalModules: number;
  completedModules: number;
  progressPercent: number;
}
