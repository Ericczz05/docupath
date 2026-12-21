package com.docupath.quiz;

import com.docupath.ai.AiJsonParser;
import com.docupath.ai.AiPromptTemplates;
import com.docupath.ai.DocumentContext;
import com.docupath.ai.LlmClient;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.common.ApiException;
import com.docupath.converter.ConverterService;
import com.docupath.converter.ExportSection;
import com.docupath.document.Document;
import com.docupath.document.DocumentService;
import com.docupath.document.DocumentStatus;
import com.docupath.roadmap.RoadmapModule;
import com.docupath.roadmap.RoadmapService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QuizService {

    private static final char[] OPTION_LABELS = {'A', 'B', 'C', 'D'};

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository attemptRepository;
    private final DocumentService documentService;
    private final RoadmapService roadmapService;
    private final UserRepository userRepository;
    private final LlmClient llmClient;
    private final AiPromptTemplates promptTemplates;
    private final AiJsonParser aiJsonParser;
    private final ConverterService converterService;

    record GeneratedQuizPayload(
            String title,
            List<GeneratedQuestionPayload> questions
    ) {
    }

    record GeneratedQuestionPayload(
            String question,
            List<String> options,
            Integer correctIndex,
            String explanation,
            String citation
    ) {
    }

    @Transactional
    public QuizDtos.QuizDetailResponse generate(UUID userId, GenerateQuizRequest request) {
        Document document = documentService.getOwnedDocument(request.documentId(), userId);
        if (document.getStatus() != DocumentStatus.EXTRACTED
                || document.getExtractedText() == null
                || document.getExtractedText().isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Tài liệu chưa trích xuất được văn bản để tạo bài trắc nghiệm"
            );
        }

        RoadmapModule module = null;
        String moduleFocus = null;
        List<String> passages;
        if (request.moduleId() != null) {
            module = roadmapService.getOwnedModule(request.moduleId(), userId);
            if (!module.getRoadmap().getDocument().getId().equals(document.getId())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Chương học không thuộc tài liệu đã chọn");
            }
            List<String> topics = roadmapService.getModuleTopics(module);
            moduleFocus = module.getTitle();
            if (!topics.isEmpty()) {
                moduleFocus += " | Key topics: " + String.join(", ", topics);
            }
            passages = DocumentContext.forChapter(document.getExtractedText(), module.getTitle(), topics);
            if (passages.isEmpty()) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "Không tìm thấy nội dung phù hợp với chương này trong tài liệu");
            }
        } else {
            passages = DocumentContext.overview(document.getExtractedText());
        }

        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));

        int requestedCount = request.resolvedNumQuestions();
        String rawJson = llmClient.completeJson(
                promptTemplates.quizSystemPrompt(),
                promptTemplates.quizUserPrompt(
                        document.getOriginalName(),
                        moduleFocus,
                        requestedCount,
                        passages
                )
        );

        GeneratedQuizPayload payload = aiJsonParser.parse(rawJson, GeneratedQuizPayload.class);
        List<QuizQuestion> normalizedQuestions = new ArrayList<>(requestedCount);
        addValidQuestions(payload, normalizedQuestions, requestedCount, passages);
        if (normalizedQuestions.size() < requestedCount) {
            String retryPrompt = promptTemplates.quizUserPrompt(
                    document.getOriginalName(), moduleFocus,
                    requestedCount - normalizedQuestions.size(), passages
            );
            if (!normalizedQuestions.isEmpty()) {
                retryPrompt += "\nDo not repeat these accepted question stems:\n"
                        + String.join("\n", normalizedQuestions.stream().map(QuizQuestion::question).toList());
            }
            String retryJson = llmClient.completeJson(promptTemplates.quizSystemPrompt(), retryPrompt);
            addValidQuestions(aiJsonParser.parse(retryJson, GeneratedQuizPayload.class),
                    normalizedQuestions, requestedCount, passages);
        }
        if (normalizedQuestions.size() < requestedCount) {
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "AI không tạo đủ câu hỏi trắc nghiệm hợp lệ. Vui lòng thử lại");
        }

        String fallbackTitle = module != null
                ? "Trắc nghiệm: " + module.getTitle()
                : "Trắc nghiệm: " + document.getOriginalName();
        String title = (payload == null || payload.title() == null || payload.title().isBlank())
                ? fallbackTitle
                : truncate(payload.title().trim(), 255);

        Quiz quiz = Quiz.builder()
                .user(owner)
                .document(document)
                .roadmapModule(module)
                .title(title)
                .questions(normalizedQuestions)
                .build();

        Quiz saved = quizRepository.save(quiz);
        return toDetailResponse(saved, List.of());
    }

    @Transactional(readOnly = true)
    public List<QuizDtos.QuizSummaryResponse> listByUser(UUID userId) {
        List<Quiz> quizzes = quizRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<QuizAttempt> allAttempts = attemptRepository.findByUserIdOrderBySubmittedAtDesc(userId);

        Map<UUID, List<QuizAttempt>> attemptsByQuiz = new HashMap<>();
        for (QuizAttempt attempt : allAttempts) {
            attemptsByQuiz.computeIfAbsent(attempt.getQuiz().getId(), k -> new ArrayList<>()).add(attempt);
        }

        return quizzes.stream().map(quiz -> {
            List<QuizAttempt> attempts = attemptsByQuiz.getOrDefault(quiz.getId(), List.of());
            QuizAttempt latest = attempts.isEmpty() ? null : attempts.get(0);
            int totalQuestions = quiz.getQuestions() == null ? 0 : quiz.getQuestions().size();
            return new QuizDtos.QuizSummaryResponse(
                    quiz.getId(),
                    quiz.getDocument().getId(),
                    quiz.getDocument().getOriginalName(),
                    quiz.getRoadmapModule() == null ? null : quiz.getRoadmapModule().getId(),
                    quiz.getRoadmapModule() == null ? null : quiz.getRoadmapModule().getTitle(),
                    quiz.getTitle(),
                    totalQuestions,
                    attempts.size(),
                    latest == null ? null : latest.getScore(),
                    latest == null ? null : computePercentage(latest.getScore(), latest.getTotalQuestions()),
                    quiz.getCreatedAt()
            );
        }).toList();
    }

    @Transactional(readOnly = true)
    public QuizDtos.QuizDetailResponse getById(UUID quizId, UUID userId) {
        Quiz quiz = getOwnedQuiz(quizId, userId);
        List<QuizAttempt> attempts = attemptRepository.findByQuizIdAndUserIdOrderBySubmittedAtDesc(quizId, userId);
        return toDetailResponse(quiz, attempts);
    }

    @Transactional(readOnly = true)
    public QuizDtos.QuizSubmitResponse getAttemptDetail(UUID quizId, UUID attemptId, UUID userId) {
        Quiz quiz = getOwnedQuiz(quizId, userId);
        QuizAttempt attempt = attemptRepository.findByIdAndQuizIdAndUserId(attemptId, quizId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy lượt làm bài"));
        return buildSubmitResponse(quiz, attempt);
    }

    @Transactional
    public void delete(UUID quizId, UUID userId) {
        Quiz quiz = getOwnedQuiz(quizId, userId);
        quizRepository.delete(quiz);
    }

    @Transactional
    public QuizDtos.QuizSubmitResponse submit(UUID quizId, UUID userId, SubmitQuizRequest request) {
        Quiz quiz = getOwnedQuiz(quizId, userId);
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));

        Map<Integer, Integer> submittedAnswers = request.answers() == null ? Map.of() : request.answers();
        List<QuizQuestion> questions = quiz.getQuestions();
        int score = 0;

        for (QuizQuestion q : questions) {
            Integer selected = submittedAnswers.get(q.index());
            if (selected != null && selected == q.correctIndex()) {
                score++;
            }
        }

        QuizAttempt attempt = QuizAttempt.builder()
                .quiz(quiz)
                .user(owner)
                .answers(new HashMap<>(submittedAnswers))
                .score(score)
                .totalQuestions(questions.size())
                .build();
        QuizAttempt savedAttempt = attemptRepository.save(attempt);

        return buildSubmitResponse(quiz, savedAttempt);
    }

    private QuizDtos.QuizSubmitResponse buildSubmitResponse(Quiz quiz, QuizAttempt attempt) {
        Map<Integer, Integer> submittedAnswers = attempt.getAnswers() == null ? Map.of() : attempt.getAnswers();
        List<QuizQuestion> questions = quiz.getQuestions();
        List<QuizDtos.QuestionResult> results = new ArrayList<>(questions.size());

        for (QuizQuestion q : questions) {
            Integer selected = submittedAnswers.get(q.index());
            boolean isCorrect = selected != null && selected == q.correctIndex();
            results.add(new QuizDtos.QuestionResult(
                    q.index(),
                    q.question(),
                    q.options(),
                    selected,
                    q.correctIndex(),
                    isCorrect,
                    q.explanation(),
                    q.citation()
            ));
        }

        return new QuizDtos.QuizSubmitResponse(
                attempt.getId(),
                quiz.getId(),
                attempt.getScore(),
                attempt.getTotalQuestions(),
                computePercentage(attempt.getScore(), attempt.getTotalQuestions()),
                attempt.getSubmittedAt(),
                results
        );
    }

    @Transactional(readOnly = true)
    public ConverterService.ConvertedFile exportQuiz(UUID quizId, UUID userId, String format, boolean includeAnswers) {
        Quiz quiz = getOwnedQuiz(quizId, userId);
        List<QuizQuestion> questions = quiz.getQuestions();

        String subtitle = "Tài liệu: " + quiz.getDocument().getOriginalName()
                + (quiz.getRoadmapModule() != null ? " | Chương: " + quiz.getRoadmapModule().getTitle() : "")
                + " | Tổng số câu: " + questions.size();

        List<ExportSection> sections = new ArrayList<>();

        List<String> questionLines = new ArrayList<>();
        for (QuizQuestion q : questions) {
            questionLines.add("Câu " + (q.index() + 1) + ": " + q.question());
            for (int i = 0; i < q.options().size(); i++) {
                char label = i < OPTION_LABELS.length ? OPTION_LABELS[i] : (char) ('A' + i);
                questionLines.add("   " + label + ". " + q.options().get(i));
            }
            questionLines.add("");
        }
        sections.add(new ExportSection("Phần 1 — Đề bài trắc nghiệm", questionLines));

        if (includeAnswers) {
            List<String> answerLines = new ArrayList<>();
            for (QuizQuestion q : questions) {
                char label = q.correctIndex() < OPTION_LABELS.length ? OPTION_LABELS[q.correctIndex()] : 'A';
                answerLines.add("Câu " + (q.index() + 1) + ": Đáp án " + label);
                if (q.explanation() != null && !q.explanation().isBlank()) {
                    answerLines.add("   Giải thích: " + q.explanation());
                }
                if (q.citation() != null && !q.citation().isBlank()) {
                    answerLines.add("   Trích dẫn: \"" + q.citation() + "\"");
                }
                answerLines.add("");
            }
            sections.add(new ExportSection("Phần 2 — Đáp án & Giải thích", answerLines));
        }

        return converterService.exportDocument(quiz.getTitle(), format, quiz.getTitle(), subtitle, sections);
    }

    private Quiz getOwnedQuiz(UUID quizId, UUID userId) {
        return quizRepository.findByIdAndUserId(quizId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bài trắc nghiệm"));
    }

    private void addValidQuestions(GeneratedQuizPayload payload, List<QuizQuestion> questions,
                                   int requestedCount, List<String> passages) {
        if (payload == null || payload.questions() == null) {
            return;
        }

        for (GeneratedQuestionPayload item : payload.questions()) {
            if (questions.size() == requestedCount) {
                break;
            }
            if (item == null
                    || item.question() == null
                    || item.question().isBlank()
                    || item.options() == null
                    || item.options().size() != 4
                    || item.options().stream().anyMatch(opt -> opt == null || opt.isBlank())
                    || item.correctIndex() == null
                    || item.correctIndex() < 0
                    || item.correctIndex() >= item.options().size()
                    || !DocumentContext.containsQuote(passages, item.citation())) {
                continue;
            }
            List<String> cleanOptions = item.options().stream()
                    .map(String::trim)
                    .toList();
            String question = item.question().trim();
            if (cleanOptions.stream().map(opt -> opt.toLowerCase(Locale.ROOT)).distinct().count() != 4
                    || questions.stream().anyMatch(saved -> saved.question().equalsIgnoreCase(question))) {
                continue;
            }
            questions.add(new QuizQuestion(
                    questions.size(),
                    question,
                    cleanOptions,
                    item.correctIndex(),
                    item.explanation() == null ? "" : item.explanation().trim(),
                    item.citation().trim()
            ));
        }
    }

    private QuizDtos.QuizDetailResponse toDetailResponse(Quiz quiz, List<QuizAttempt> attempts) {
        List<QuizDtos.PublicQuestion> publicQuestions = quiz.getQuestions().stream()
                .map(q -> new QuizDtos.PublicQuestion(q.index(), q.question(), q.options()))
                .toList();
        List<QuizDtos.AttemptSummary> attemptSummaries = attempts.stream()
                .map(a -> new QuizDtos.AttemptSummary(
                        a.getId(),
                        a.getScore(),
                        a.getTotalQuestions(),
                        computePercentage(a.getScore(), a.getTotalQuestions()),
                        a.getSubmittedAt()
                ))
                .toList();

        return new QuizDtos.QuizDetailResponse(
                quiz.getId(),
                quiz.getDocument().getId(),
                quiz.getDocument().getOriginalName(),
                quiz.getRoadmapModule() == null ? null : quiz.getRoadmapModule().getId(),
                quiz.getRoadmapModule() == null ? null : quiz.getRoadmapModule().getTitle(),
                quiz.getTitle(),
                publicQuestions.size(),
                quiz.getCreatedAt(),
                publicQuestions,
                attemptSummaries
        );
    }

    static int computePercentage(int score, int total) {
        if (total <= 0) {
            return 0;
        }
        return (int) Math.round((score * 100.0) / total);
    }

    private String truncate(String s, int maxLen) {
        return s.length() <= maxLen ? s : s.substring(0, maxLen);
    }
}
