package com.docupath.roadmap;

import java.util.UUID;

public record ModuleToggleResponse(
        UUID roadmapId,
        RoadmapModuleResponse module,
        int totalModules,
        int completedModules,
        int progressPercent
) {
}
