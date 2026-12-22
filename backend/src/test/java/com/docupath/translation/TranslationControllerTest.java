package com.docupath.translation;

import com.docupath.ai.LlmClient;
import com.docupath.auth.JwtService;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.stubbing.Answer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.translation.provider=gemini")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TranslationControllerTest {

    private static final String INPUT_MARKER = "Translate these segments now:\n";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private LlmClient llmClient;

    private String token;

    @BeforeEach
    void setUp() {
        User user = userRepository.save(User.builder()
                .email("translator-" + UUID.randomUUID() + "@docupath.dev")
                .passwordHash("hash")
                .fullName("Translator User")
                .build());
        token = jwtService.generateToken(user);
    }

    @Test
    void translatesDocxAndKeepsTextFormattingTablesAndImages() throws Exception {
        stubTranslator();
        byte[] docxBytes = createDocx();
        MockMultipartFile file = new MockMultipartFile("file", "bai-hoc.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document", docxBytes);

        MvcResult result = mockMvc.perform(multipart("/api/converter/translate")
                        .file(file)
                        .param("sourceLang", "vi")
                        .param("targetLang", "en")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("bai-hoc-en.docx")))
                .andReturn();

        try (XWPFDocument translated = new XWPFDocument(
                new ByteArrayInputStream(result.getResponse().getContentAsByteArray()));
             XWPFWordExtractor extractor = new XWPFWordExtractor(translated)) {
            assertThat(extractor.getText()).contains("[DỊCH] Chương mở đầu")
                    .contains("[DỊCH] Nội dung trong bảng");
            assertThat(translated.getParagraphs().getFirst().getAlignment()).isEqualTo(ParagraphAlignment.CENTER);
            assertThat(translated.getParagraphs().getFirst().getRuns().getFirst().isBold()).isTrue();
            assertThat(translated.getTables()).hasSize(1);
            assertThat(translated.getAllPictures()).hasSize(1);
            assertThat(translated.getParagraphs()).hasSize(3);
        }
    }

    @Test
    void translatesPdfByOverlayWithoutChangingPageGeometry() throws Exception {
        stubTranslator();
        byte[] pdfBytes = createPdf("Hello world");
        MockMultipartFile file = new MockMultipartFile("file", "notes.pdf", "application/pdf", pdfBytes);

        MvcResult result = mockMvc.perform(multipart("/api/converter/translate")
                        .file(file)
                        .param("sourceLang", "en")
                        .param("targetLang", "vi")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("notes-vi.pdf")))
                .andReturn();

        byte[] translatedBytes = result.getResponse().getContentAsByteArray();
        try (PDDocument original = Loader.loadPDF(pdfBytes); PDDocument translated = Loader.loadPDF(translatedBytes)) {
            assertThat(translated.getNumberOfPages()).isEqualTo(original.getNumberOfPages());
            assertThat(translated.getPage(0).getMediaBox().getWidth())
                    .isEqualTo(original.getPage(0).getMediaBox().getWidth());
            assertThat(translated.getPage(0).getMediaBox().getHeight())
                    .isEqualTo(original.getPage(0).getMediaBox().getHeight());
            String pdfText = new PDFTextStripper().getText(translated);
            assertThat(pdfText).contains("Xin chào thế giới");
        }
    }

    @Test
    void rejectsInvalidDirectionAndUnauthenticatedRequests() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "notes.pdf", "application/pdf", createPdf("Hello"));
        mockMvc.perform(multipart("/api/converter/translate")
                        .file(file)
                        .param("sourceLang", "vi")
                        .param("targetLang", "fr")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());

        mockMvc.perform(multipart("/api/converter/translate")
                        .file(file)
                        .param("sourceLang", "vi")
                        .param("targetLang", "en"))
                .andExpect(status().isUnauthorized());
    }

    private void stubTranslator() {
        when(llmClient.completeJson(anyString(), anyString())).thenAnswer((Answer<String>) invocation -> {
            String prompt = invocation.getArgument(1, String.class);
            JsonNode request = objectMapper.readTree(prompt.substring(prompt.indexOf(INPUT_MARKER) + INPUT_MARKER.length()));
            List<String> translated = new ArrayList<>();
            for (JsonNode segment : request.path("segments")) {
                String text = segment.asText();
                translated.add(text.equals("Hello world") ? "Xin chào thế giới" : "[DỊCH] " + text);
            }
            return objectMapper.writeValueAsString(java.util.Map.of("translations", translated));
        });
    }

    static byte[] createPdf(String text) throws Exception {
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

    static byte[] createDocx() throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XWPFParagraph heading = doc.createParagraph();
            heading.setAlignment(ParagraphAlignment.CENTER);
            var headingRun = heading.createRun();
            headingRun.setBold(true);
            headingRun.setText("Chương mở đầu");

            XWPFParagraph body = doc.createParagraph();
            body.createRun().setText("Xin chào thế giới");

            XWPFTable table = doc.createTable(1, 1);
            table.getRow(0).getCell(0).setText("Nội dung trong bảng");

            ByteArrayOutputStream image = new ByteArrayOutputStream();
            ImageIO.write(new BufferedImage(32, 32, BufferedImage.TYPE_INT_RGB), "png", image);
            doc.createParagraph().createRun().addPicture(new ByteArrayInputStream(image.toByteArray()),
                    XWPFDocument.PICTURE_TYPE_PNG, "figure.png", 400000, 400000);
            doc.write(out);
            return out.toByteArray();
        }
    }
}
