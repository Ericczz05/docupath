package com.docupath.roadmap;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RoadmapDetailResponse(
        UUID id,
        UUID documentId,
        String documentName,
        String title,
        String summary,
        double totalEstimatedHours,
        int totalModules,
        int completedModules,
        int progressPercent,
        Instant createdAt,
        List<RoadmapModuleResponse> modules
) {
}
