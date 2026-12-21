package com.docupath.quiz;

import com.docupath.auth.UserPrincipal;
import com.docupath.converter.ConverterController;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @PostMapping("/generate")
    public ResponseEntity<QuizDtos.QuizDetailResponse> generate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateQuizRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.generate(principal.id(), request));
    }

    @GetMapping
    public ResponseEntity<List<QuizDtos.QuizSummaryResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(quizService.listByUser(principal.id()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizDtos.QuizDetailResponse> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(quizService.getById(id, principal.id()));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<QuizDtos.QuizSubmitResponse> submit(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody SubmitQuizRequest request
    ) {
        return ResponseEntity.ok(quizService.submit(id, principal.id(), request));
    }

    @GetMapping("/{id}/attempts/{attemptId}")
    public ResponseEntity<QuizDtos.QuizSubmitResponse> getAttemptDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @PathVariable UUID attemptId
    ) {
        return ResponseEntity.ok(quizService.getAttemptDetail(id, attemptId, principal.id()));
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> export(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam(defaultValue = "pdf") String format,
            @RequestParam(defaultValue = "true") boolean includeAnswers
    ) {
        return ConverterController.buildFileResponse(
                quizService.exportQuiz(id, principal.id(), format, includeAnswers)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        quizService.delete(id, principal.id());
        return ResponseEntity.noContent().build();
    }
}
