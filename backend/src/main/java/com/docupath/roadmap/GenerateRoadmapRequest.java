package com.docupath.roadmap;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record GenerateRoadmapRequest(
        @NotNull(message = "documentId không được để trống")
        UUID documentId,

        @Size(max = 50, message = "targetLevel tối đa 50 ký tự")
        String targetLevel
) {
    public String normalizedTargetLevel() {
        return (targetLevel == null || targetLevel.isBlank()) ? "INTERMEDIATE" : targetLevel.trim();
    }
}
