package com.docupath.quiz;

import java.util.List;

public record QuizQuestion(
        int index,
        String question,
        List<String> options,
        int correctIndex,
        String explanation,
        String citation,
        List<String> acceptedAnswers
) {
    public boolean written() {
        return acceptedAnswers != null && !acceptedAnswers.isEmpty();
    }

    public boolean matches(String answer) {
        if (answer == null || answer.isBlank()) {
            return false;
        }
        if (!written()) {
            return Integer.toString(correctIndex).equals(answer);
        }
        String value = normalize(answer);
        return acceptedAnswers.stream().anyMatch(expected -> normalize(expected).equalsIgnoreCase(value));
    }

    private static String normalize(String text) {
        return java.text.Normalizer.normalize(text, java.text.Normalizer.Form.NFC)
                .strip().replaceAll("(?U)\\s+", " ");
    }
}
