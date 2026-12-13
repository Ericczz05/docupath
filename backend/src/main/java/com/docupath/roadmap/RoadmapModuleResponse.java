package com.docupath.roadmap;

import java.util.List;
import java.util.UUID;

public record RoadmapModuleResponse(
        UUID id,
        int orderIndex,
        String title,
        String description,
        List<String> keyTopics,
        double estimatedHours,
        boolean completed
) {
}
