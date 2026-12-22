package com.docupath.translation;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.io.ByteArrayInputStream;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "app.translation.provider=local")
@ActiveProfiles("test")
@EnabledIfSystemProperty(named = "test.nllb", matches = "true")
class LocalTranslationTest {
    @Autowired private DocxLayoutTranslator docx;
    @Autowired private PdfLayoutTranslator pdf;

    @Test
    void translatesWordWithLocalModel() throws Exception {
        byte[] output = docx.translate(TranslationControllerTest.createDocx(), "vi", "en");
        try (var document = new XWPFDocument(new ByteArrayInputStream(output));
             var extractor = new XWPFWordExtractor(document)) {
            assertThat(extractor.getText()).containsIgnoringCase("world").doesNotContain("Xin chào");
            assertThat(document.getTables()).hasSize(1);
            assertThat(document.getAllPictures()).hasSize(1);
        }
    }

    @Test
    void translatesPdfWithLocalModel() throws Exception {
        byte[] input = TranslationControllerTest.createPdf("Good morning!");
        try (var document = Loader.loadPDF(pdf.translate(input, "en", "vi"))) {
            assertThat(new PDFTextStripper().getText(document)).containsIgnoringCase("chào");
        }
    }
}
