package com.docupath.quiz;

import com.docupath.ai.LlmClient;
import com.docupath.auth.JwtService;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.document.Document;
import com.docupath.document.DocumentFileType;
import com.docupath.document.DocumentRepository;
import com.docupath.document.DocumentStatus;
import com.docupath.roadmap.Roadmap;
import com.docupath.roadmap.RoadmapModule;
import com.docupath.roadmap.RoadmapRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayInputStream;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class QuizControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository attemptRepository;

    @Autowired
    private RoadmapRepository roadmapRepository;

    @Autowired
    private JwtService jwtService;

    @MockBean
    private LlmClient llmClient;

    private Document document;
    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() {
        attemptRepository.deleteAll();
        quizRepository.deleteAll();
        documentRepository.deleteAll();
        userRepository.deleteAll();

        User owner = userRepository.save(User.builder()
                .email("quiz-owner@docupath.dev")
                .passwordHash("hash")
                .fullName("Quiz Owner")
                .build());
        User other = userRepository.save(User.builder()
                .email("quiz-other@docupath.dev")
                .passwordHash("hash")
                .fullName("Other User")
                .build());

        document = documentRepository.save(Document.builder()
                .user(owner)
                .originalName("jwt-security.pdf")
                .fileType(DocumentFileType.PDF)
                .fileSize(2048)
                .storageKey("users/owner/jwt-security.pdf")
                .extractedText("JWT gồm 3 phần: Header, Payload và Signature. Spring Security dùng SessionCreationPolicy.STATELESS.")
                .status(DocumentStatus.EXTRACTED)
                .build());

        ownerToken = jwtService.generateToken(owner);
        otherToken = jwtService.generateToken(other);
    }

    @Test
    void gradesWrittenAnswersAndKeepsThemInHistory() throws Exception {
        when(llmClient.completeJson(anyString(), anyString())).thenReturn("""
                {"questions":[{"question":"JWT gồm mấy phần?","acceptedAnswers":["3","Ba phần"],
                "citation":"JWT gồm 3 phần"}]}
                """);
        String auth = "Bearer " + ownerToken;
        var created = mockMvc.perform(post("/api/quizzes/generate").header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new GenerateQuizRequest(document.getId(), null, 1, true))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.questions[0].options").isEmpty())
                .andExpect(jsonPath("$.questions[0].acceptedAnswers").doesNotExist()).andReturn();
        String id = objectMapper.readTree(created.getResponse().getContentAsByteArray()).get("id").asText();
        var submitted = mockMvc.perform(post("/api/quizzes/{id}/submit", id).header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"answers":{"0":"BA   phần"}}
                                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.score").value(1)).andReturn();
        String attempt = objectMapper.readTree(submitted.getResponse().getContentAsByteArray()).get("attemptId").asText();
        mockMvc.perform(get("/api/quizzes/{id}/attempts/{attempt}", id, attempt)
                        .header(HttpHeaders.AUTHORIZATION, auth))
                .andExpect(jsonPath("$.results[0].writtenAnswer").value("BA   phần"))
                .andExpect(jsonPath("$.results[0].acceptedAnswers[0]").value("3"));
    }

    @Test
    void generatesFiftyQuestionsAcrossBatches() throws Exception {
        var counter = new java.util.concurrent.atomic.AtomicInteger();
        when(llmClient.completeJson(anyString(), anyString())).thenAnswer(invocation -> {
            var questions = java.util.stream.IntStream.range(0, 10)
                    .mapToObj(i -> Map.of("question", "JWT " + counter.incrementAndGet(),
                            "options", java.util.List.of("A", "B", "C", "D"),
                            "correctIndex", 2, "citation", "JWT gồm 3 phần"))
                    .toList();
            return objectMapper.writeValueAsString(Map.of("questions", questions));
        });
        mockMvc.perform(post("/api/quizzes/generate")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new GenerateQuizRequest(document.getId(), null, 50))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.questions.length()").value(50))
                .andExpect(jsonPath("$.questions[49].index").value(49));
    }

    @Test
    void replacesInvalidQuestionsAndRejectsAnIncompleteQuiz() throws Exception {
        String invalid = """
                {"questions": [
                  {"question": "Thiếu đáp án", "options": ["Một", "Hai", "Ba", "Bốn"]},
                  {"question": "Lệch đáp án", "options": ["Một", "", "Ba", "Bốn"], "correctIndex": 2}
                ]}
                """;
        String valid = """
                {"questions": [
                  {"question": "JWT gồm mấy phần?", "options": ["Một", "Hai", "Ba", "Bốn"], "correctIndex": 2,
                   "citation": "JWT gồm 3 phần"}
                ]}
                """;
        String auth = "Bearer " + ownerToken;
        String request = objectMapper.writeValueAsString(new GenerateQuizRequest(document.getId(), null, 1));
        when(llmClient.completeJson(anyString(), anyString())).thenReturn(invalid, invalid, invalid, valid);

        mockMvc.perform(post("/api/quizzes/generate").header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isBadGateway());
        mockMvc.perform(get("/api/quizzes").header(HttpHeaders.AUTHORIZATION, auth))
                .andExpect(jsonPath("$.length()").value(0));

        MvcResult result = mockMvc.perform(post("/api/quizzes/generate").header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.questions.length()").value(1))
                .andExpect(jsonPath("$.questions[0].question").value("JWT gồm mấy phần?"))
                .andReturn();
        String quizId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
        mockMvc.perform(post("/api/quizzes/{id}/submit", quizId).header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"answers\":{\"0\":2}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(1));
    }

    @Test
    void generatesModuleQuizFromItsChapterAndRejectsAnOutOfChapterQuote() throws Exception {
        String before = "Câu này chỉ nằm ở chương đầu.";
        String target = "Chỉ mục bitmap hỗ trợ truy vấn phân tích.";
        String after = "Câu này chỉ nằm ở chương cuối.";
        document.setExtractedText("Chương 1: Mở đầu\n" + before + "\n" + "Nội dung mở đầu. ".repeat(2_000)
                + "\nChương 2: Chỉ mục\n" + target + "\nChương 3: Phụ lục\n" + after);
        document = documentRepository.save(document);
        Roadmap roadmap = Roadmap.builder()
                .title("Cơ sở dữ liệu").user(document.getUser()).document(document).build();
        RoadmapModule module = RoadmapModule.builder().title("Chỉ mục").orderIndex(1)
                .keyTopics("[\"bitmap\"]").build();
        roadmap.addModule(module);
        roadmapRepository.save(roadmap);

        String aiJson = """
                {"questions": [
                  {"question": "Loại chỉ mục nào hỗ trợ truy vấn phân tích?",
                   "options": ["Bitmap", "Hash", "B-tree", "Không có"], "correctIndex": 0, "citation": "%s"}
                ]}
                """;
        when(llmClient.completeJson(anyString(), anyString())).thenAnswer(invocation -> {
            assertThat(invocation.<String>getArgument(1)).contains(target).doesNotContain(before, after);
            return aiJson.formatted(before);
        }).thenAnswer(invocation -> {
            assertThat(invocation.<String>getArgument(1)).contains(target).doesNotContain(before, after);
            return aiJson.formatted(target);
        });

        String auth = "Bearer " + ownerToken;
        String request = objectMapper.writeValueAsString(new GenerateQuizRequest(document.getId(), module.getId(), 1));
        MvcResult result = mockMvc.perform(post("/api/quizzes/generate").header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isCreated())
                .andReturn();
        String quizId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
        mockMvc.perform(post("/api/quizzes/{id}/submit", quizId).header(HttpHeaders.AUTHORIZATION, auth)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"answers\":{\"0\":0}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results[0].citation").value(target));
    }

    @Test
    void generateGradePersistAttemptAndExportPdfDocx() throws Exception {
        String aiJson = """
                {
                  "title": "Kiểm tra kiến thức JWT",
                  "questions": [
                    {
                      "question": "Một chuỗi JWT chuẩn gồm mấy phần?",
                      "options": ["2 phần", "3 phần", "4 phần", "5 phần"],
                      "correctIndex": 1,
                      "explanation": "JWT gồm 3 phần: Header, Payload và Signature.",
                      "citation": "JWT gồm 3 phần: Header, Payload và Signature."
                    },
                    {
                      "question": "Chính sách phiên nào được dùng cho REST API JWT stateless?",
                      "options": ["ALWAYS", "IF_REQUIRED", "STATELESS", "NEVER"],
                      "correctIndex": 2,
                      "explanation": "Spring Security cấu hình SessionCreationPolicy.STATELESS để không lưu session server.",
                      "citation": "Spring Security dùng SessionCreationPolicy.STATELESS."
                    }
                  ]
                }
                """;
        when(llmClient.completeJson(anyString(), anyString())).thenReturn(aiJson);

        GenerateQuizRequest genReq = new GenerateQuizRequest(document.getId(), null, 2);
        MvcResult genRes = mockMvc.perform(post("/api/quizzes/generate")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(genReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Kiểm tra kiến thức JWT"))
                .andExpect(jsonPath("$.totalQuestions").value(2))
                .andExpect(jsonPath("$.questions[0].correctIndex").doesNotExist())
                .andReturn();

        JsonNode created = objectMapper.readTree(genRes.getResponse().getContentAsString());
        String quizId = created.get("id").asText();

        // Another user cannot view or submit owner's quiz
        mockMvc.perform(get("/api/quizzes/{id}", quizId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Submit 1 correct (index 0 -> option 1), 1 wrong (index 1 -> option 0)
        SubmitQuizRequest submitReq = new SubmitQuizRequest(Map.of(0, "1", 1, "0"));
        MvcResult submitRes = mockMvc.perform(post("/api/quizzes/{id}/submit", quizId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(submitReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(1))
                .andExpect(jsonPath("$.totalQuestions").value(2))
                .andExpect(jsonPath("$.percentage").value(50))
                .andExpect(jsonPath("$.results[0].correct").value(true))
                .andExpect(jsonPath("$.results[1].correct").value(false))
                .andExpect(jsonPath("$.results[1].correctIndex").value(2))
                .andExpect(jsonPath("$.results[1].explanation").isNotEmpty())
                .andExpect(jsonPath("$.results[1].citation").isNotEmpty())
                .andReturn();

        String attemptId = objectMapper.readTree(submitRes.getResponse().getContentAsString()).get("attemptId").asText();
        assertThat(attemptRepository.count()).isEqualTo(1);

        // Fetch attempt detail (owner ok, other user 404)
        mockMvc.perform(get("/api/quizzes/{id}/attempts/{attemptId}", quizId, attemptId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attemptId").value(attemptId))
                .andExpect(jsonPath("$.score").value(1))
                .andExpect(jsonPath("$.results[1].correctIndex").value(2));

        mockMvc.perform(get("/api/quizzes/{id}/attempts/{attemptId}", quizId, attemptId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Export PDF without answers
        MvcResult pdfBlankRes = mockMvc.perform(get("/api/quizzes/{id}/export", quizId)
                        .param("format", "pdf")
                        .param("includeAnswers", "false")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString(".pdf")))
                .andReturn();
        try (PDDocument pdf = Loader.loadPDF(pdfBlankRes.getResponse().getContentAsByteArray())) {
            String text = new PDFTextStripper().getText(pdf);
            assertThat(text).contains("Kiểm tra kiến thức JWT").doesNotContain("Phần 2 — Đáp án");
        }

        // Export PDF and verify Vietnamese text
        MvcResult pdfRes = mockMvc.perform(get("/api/quizzes/{id}/export", quizId)
                        .param("format", "pdf")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString(".pdf")))
                .andReturn();
        try (PDDocument pdf = Loader.loadPDF(pdfRes.getResponse().getContentAsByteArray())) {
            String text = new PDFTextStripper().getText(pdf);
            assertThat(text).contains("Kiểm tra kiến thức JWT").contains("Đáp án B");
        }

        // Export DOCX and verify Vietnamese text
        MvcResult docxRes = mockMvc.perform(get("/api/quizzes/{id}/export", quizId)
                        .param("format", "docx")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString(".docx")))
                .andReturn();
        try (XWPFDocument docx = new XWPFDocument(new ByteArrayInputStream(docxRes.getResponse().getContentAsByteArray()));
             XWPFWordExtractor extractor = new XWPFWordExtractor(docx)) {
            assertThat(extractor.getText()).contains("Kiểm tra kiến thức JWT").contains("Đáp án C");
        }

        // Another user cannot delete
        mockMvc.perform(delete("/api/quizzes/{id}", quizId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Owner deletes quiz
        mockMvc.perform(delete("/api/quizzes/{id}", quizId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/quizzes/{id}", quizId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isNotFound());
    }
}
