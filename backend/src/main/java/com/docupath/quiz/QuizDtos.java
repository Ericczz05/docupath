package com.docupath.quiz;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record QuizDtos() {

    public record PublicQuestion(
            int index,
            String question,
            List<String> options
    ) {
    }

    public record AttemptSummary(
            UUID id,
            int score,
            int totalQuestions,
            int percentage,
            Instant submittedAt
    ) {
    }

    public record QuizSummaryResponse(
            UUID id,
            UUID documentId,
            String documentName,
            UUID moduleId,
            String moduleTitle,
            String title,
            int totalQuestions,
            int attemptCount,
            Integer latestScore,
            Integer latestPercentage,
            Instant createdAt
    ) {
    }

    public record QuizDetailResponse(
            UUID id,
            UUID documentId,
            String documentName,
            UUID moduleId,
            String moduleTitle,
            String title,
            int totalQuestions,
            Instant createdAt,
            List<PublicQuestion> questions,
            List<AttemptSummary> attempts
    ) {
    }

    public record QuestionResult(
            int index,
            String question,
            List<String> options,
            Integer selectedIndex,
            int correctIndex,
            boolean correct,
            String explanation,
            String citation,
            String writtenAnswer,
            List<String> acceptedAnswers
    ) {
    }

    public record QuizSubmitResponse(
            UUID attemptId,
            UUID quizId,
            int score,
            int totalQuestions,
            int percentage,
            Instant submittedAt,
            List<QuestionResult> results
    ) {
    }
}
