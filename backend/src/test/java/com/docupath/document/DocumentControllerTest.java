package com.docupath.document;

import com.docupath.auth.JwtService;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DocumentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private JwtService jwtService;

    @MockBean
    private ObjectStorageService storageService;

    private final Map<String, byte[]> fakeBucket = new ConcurrentHashMap<>();
    private String ownerToken;
    private String otherUserToken;

    @BeforeEach
    void setUp() {
        documentRepository.deleteAll();
        userRepository.deleteAll();
        fakeBucket.clear();

        doAnswer(inv -> {
            fakeBucket.put(inv.getArgument(0), inv.getArgument(1));
            return null;
        }).when(storageService).upload(anyString(), any(byte[].class), anyString());
        when(storageService.download(anyString())).thenAnswer(inv -> fakeBucket.get(inv.getArgument(0)));
        doAnswer(inv -> {
            fakeBucket.remove(inv.getArgument(0));
            return null;
        }).when(storageService).delete(anyString());

        User owner = userRepository.save(User.builder()
                .email("owner@docupath.dev")
                .passwordHash("hash")
                .fullName("Owner User")
                .build());
        User other = userRepository.save(User.builder()
                .email("other@docupath.dev")
                .passwordHash("hash")
                .fullName("Other User")
                .build());

        ownerToken = jwtService.generateToken(owner);
        otherUserToken = jwtService.generateToken(other);
    }

    @Test
    void uploadListDownloadDeletePdfWithOwnershipEnforcement() throws Exception {
        byte[] pdfBytes = createPdfWithText("Spring Boot Architecture Chapter 1");
        MockMultipartFile file = new MockMultipartFile("file", "chapter1.pdf", "application/pdf", pdfBytes);

        MvcResult uploadResult = mockMvc.perform(multipart("/api/documents/upload")
                        .file(file)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originalName").value("chapter1.pdf"))
                .andExpect(jsonPath("$.fileType").value("PDF"))
                .andExpect(jsonPath("$.status").value("EXTRACTED"))
                .andReturn();

        JsonNode uploaded = objectMapper.readTree(uploadResult.getResponse().getContentAsString());
        String docId = uploaded.get("id").asText();
        assertThat(uploaded.get("extractedCharCount").asInt()).isGreaterThan(10);

        mockMvc.perform(get("/api/documents")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(docId));

        // Another user must not see, download, or delete owner's document
        mockMvc.perform(get("/api/documents")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherUserToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/documents/{id}/download", docId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherUserToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/documents/{id}", docId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + otherUserToken))
                .andExpect(status().isNotFound());

        // Owner downloads successfully
        mockMvc.perform(get("/api/documents/{id}/download", docId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, org.hamcrest.Matchers.containsString("chapter1.pdf")))
                .andExpect(content().bytes(pdfBytes));

        // Owner deletes successfully
        mockMvc.perform(delete("/api/documents/{id}", docId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        assertThat(fakeBucket).isEmpty();
        assertThat(documentRepository.count()).isZero();
    }

    @Test
    void uploadDocxExtractsParagraphText() throws Exception {
        byte[] docxBytes = createDocxWithText("Java 21 Records and Pattern Matching");
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "java21.docx",
                DocumentFileType.DOCX.getContentType(),
                docxBytes
        );

        mockMvc.perform(multipart("/api/documents/upload")
                        .file(file)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fileType").value("DOCX"))
                .andExpect(jsonPath("$.status").value("EXTRACTED"))
                .andExpect(jsonPath("$.extractedCharCount").value(org.hamcrest.Matchers.greaterThan(20)));
    }

    private byte[] createPdfWithText(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                stream.newLineAtOffset(50, 700);
                stream.showText(text);
                stream.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    private byte[] createDocxWithText(String text) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.createParagraph().createRun().setText(text);
            doc.write(out);
            return out.toByteArray();
        }
    }
}
