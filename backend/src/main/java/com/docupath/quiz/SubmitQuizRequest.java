package com.docupath.quiz;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record SubmitQuizRequest(
        @NotNull(message = "Danh sách đáp án không được để trống")
        Map<Integer, Integer> answers
) {
}
