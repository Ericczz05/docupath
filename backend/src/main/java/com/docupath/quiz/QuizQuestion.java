package com.docupath.quiz;

import java.util.List;

public record QuizQuestion(
        int index,
        String question,
        List<String> options,
        int correctIndex,
        String explanation,
        String citation
) {
}
