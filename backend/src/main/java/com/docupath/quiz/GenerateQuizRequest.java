package com.docupath.quiz;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record GenerateQuizRequest(
        @NotNull(message = "documentId không được để trống")
        UUID documentId,

        UUID moduleId,

        @Min(value = 1, message = "Số câu hỏi tối thiểu là 1")
        @Max(value = 50, message = "Số câu hỏi tối đa là 50")
        Integer numQuestions,
        boolean shortAnswer
) {
    public GenerateQuizRequest(UUID documentId, UUID moduleId, Integer numQuestions) {
        this(documentId, moduleId, numQuestions, false);
    }

    public int resolvedNumQuestions() {
        return numQuestions == null ? 5 : numQuestions;
    }
}
