package com.docupath.roadmap;

import com.docupath.ai.LlmClient;
import com.docupath.auth.JwtService;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.document.Document;
import com.docupath.document.DocumentFileType;
import com.docupath.document.DocumentRepository;
import com.docupath.document.DocumentStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RoadmapControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private RoadmapRepository roadmapRepository;

    @Autowired
    private JwtService jwtService;

    @MockBean
    private LlmClient llmClient;

    private User owner;
    private Document document;
    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() {
        roadmapRepository.deleteAll();
        documentRepository.deleteAll();
        userRepository.deleteAll();

        owner = userRepository.save(User.builder()
                .email("roadmap-owner@docupath.dev")
                .passwordHash("hash")
                .fullName("Roadmap Owner")
                .build());
        User other = userRepository.save(User.builder()
                .email("roadmap-other@docupath.dev")
                .passwordHash("hash")
                .fullName("Other User")
                .build());

        document = documentRepository.save(Document.builder()
                .user(owner)
                .originalName("spring-boot-guide.pdf")
                .fileType(DocumentFileType.PDF)
                .fileSize(4096)
                .storageKey("users/owner/spring-boot-guide.pdf")
                .extractedText("Chương 1: Spring IoC Container và Dependency Injection. Chương 2: Spring Security JWT.")
                .status(DocumentStatus.EXTRACTED)
                .build());

        ownerToken = jwtService.generateToken(owner);
        otherToken = jwtService.generateToken(other);
    }

    @Test
    void generateListToggleAndExportRoadmapWithOwnershipCheck() throws Exception {
        String aiResponse = """
                ```json
                {
                  "title": "Lộ trình làm chủ Spring Boot",
                  "summary": "Nắm vững kiến trúc IoC và bảo mật JWT từ nền tảng đến thực hành.",
                  "totalEstimatedHours": 6.0,
                  "modules": [
                    {
                      "orderIndex": 1,
                      "title": "Spring IoC & DI",
                      "description": "Hiểu cơ chế quản lý Bean và tiêm phụ thuộc.",
                      "keyTopics": ["Bean Lifecycle", "Constructor Injection"],
                      "estimatedHours": 2.5
                    },
                    {
                      "orderIndex": 2,
                      "title": "Spring Security & JWT",
                      "description": "Xây dựng xác thực stateless với JWT.",
                      "keyTopics": ["SecurityFilterChain", "OncePerRequestFilter"],
                      "estimatedHours": 3.5
                    }
                  ]
                }
                ```
                """;
        when(llmClient.completeJson(anyString(), anyString())).thenReturn(aiResponse);

        GenerateRoadmapRequest req = new GenerateRoadmapRequest(document.getId(), "INTERMEDIATE");
        MvcResult createResult = mockMvc.perform(post("/api/roadmaps/generate")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Lộ trình làm chủ Spring Boot"))
                .andExpect(jsonPath("$.totalModules").value(2))
                .andExpect(jsonPath("$.completedModules").value(0))
                .andExpect(jsonPath("$.progressPercent").value(0))
                .andExpect(jsonPath("$.modules[0].keyTopics[0]").value("Bean Lifecycle"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String roadmapId = created.get("id").asText();
        String firstModuleId = created.get("modules").get(0).get("id").asText();

        // Owner lists and fetches roadmap
        mockMvc.perform(get("/api/roadmaps")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(roadmapId));

        // Another user cannot read or toggle
        mockMvc.perform(get("/api/roadmaps/{id}", roadmapId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(patch("/api/roadmaps/modules/{moduleId}/toggle", firstModuleId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Owner toggles first module -> 50%
        mockMvc.perform(patch("/api/roadmaps/modules/{moduleId}/toggle", firstModuleId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.module.completed").value(true))
                .andExpect(jsonPath("$.completedModules").value(1))
                .andExpect(jsonPath("$.progressPercent").value(50));

        // Export roadmap to PDF & DOCX
        mockMvc.perform(get("/api/roadmaps/{id}/export", roadmapId)
                        .param("format", "pdf")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString(".pdf")));

        mockMvc.perform(get("/api/roadmaps/{id}/export", roadmapId)
                        .param("format", "docx")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString(".docx")));

        // Another user cannot delete
        mockMvc.perform(delete("/api/roadmaps/{id}", roadmapId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Owner deletes roadmap
        mockMvc.perform(delete("/api/roadmaps/{id}", roadmapId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/roadmaps/{id}", roadmapId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isNotFound());
    }
}
