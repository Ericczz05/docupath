package com.docupath.converter;

import com.docupath.auth.JwtService;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.document.Document;
import com.docupath.document.DocumentFileType;
import com.docupath.document.DocumentRepository;
import com.docupath.document.DocumentStatus;
import com.docupath.document.ObjectStorageService;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ConverterControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private JwtService jwtService;

    @MockBean
    private ObjectStorageService storageService;

    private User user;
    private String token;

    @BeforeEach
    void setUp() {
        documentRepository.deleteAll();
        userRepository.deleteAll();
        user = userRepository.save(User.builder()
                .email("converter@docupath.dev")
                .passwordHash("hash")
                .fullName("Converter User")
                .build());
        token = jwtService.generateToken(user);
    }

    @Test
    void convertsUploadedPdfToValidDocx() throws Exception {
        byte[] pdfBytes = createPdf("DocuPath PDF to Word Test");
        MockMultipartFile file = new MockMultipartFile("file", "lecture.pdf", "application/pdf", pdfBytes);

        MvcResult result = mockMvc.perform(multipart("/api/converter/pdf-to-docx")
                        .file(file)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("lecture.docx")))
                .andReturn();

        byte[] docxBytes = result.getResponse().getContentAsByteArray();
        try (XWPFDocument docx = new XWPFDocument(new ByteArrayInputStream(docxBytes));
             XWPFWordExtractor extractor = new XWPFWordExtractor(docx)) {
            assertThat(extractor.getText()).contains("DocuPath PDF to Word Test");
        }
    }

    @Test
    void convertsUploadedVietnameseDocxToValidPdf() throws Exception {
        byte[] docxBytes = createDocx("Lộ trình học tập tiếng Việt - Chương 1");
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "bai-giang.docx",
                DocumentFileType.DOCX.getContentType(),
                docxBytes
        );

        MvcResult result = mockMvc.perform(multipart("/api/converter/docx-to-pdf")
                        .file(file)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("bai-giang.pdf")))
                .andReturn();

        byte[] pdfBytes = result.getResponse().getContentAsByteArray();
        try (PDDocument pdf = Loader.loadPDF(pdfBytes)) {
            String extracted = new PDFTextStripper().getText(pdf);
            assertThat(extracted).contains("Lộ trình học tập tiếng Việt");
        }
    }

    @Test
    void convertsStoredDocumentByIdAndRejectsWrongExtension() throws Exception {
        byte[] pdfBytes = createPdf("Stored PDF content");
        Document doc = documentRepository.save(Document.builder()
                .user(user)
                .originalName("stored.pdf")
                .fileType(DocumentFileType.PDF)
                .fileSize(pdfBytes.length)
                .storageKey("users/test/stored.pdf")
                .status(DocumentStatus.EXTRACTED)
                .extractedText("Stored PDF content")
                .build());
        when(storageService.download("users/test/stored.pdf")).thenReturn(pdfBytes);

        mockMvc.perform(post("/api/converter/pdf-to-docx")
                        .param("documentId", doc.getId().toString())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("stored.docx")));

        // Trying docx-to-pdf on a PDF document must return 400
        mockMvc.perform(post("/api/converter/docx-to-pdf")
                        .param("documentId", doc.getId().toString())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    private byte[] createPdf(String text) throws Exception {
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

    private byte[] createDocx(String text) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.createParagraph().createRun().setText(text);
            doc.write(out);
            return out.toByteArray();
        }
    }
}
