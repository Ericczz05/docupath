package com.docupath.converter;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;

class PdfWordWriterTest {
    @Test
    void preservesBlankAndRotatedPagesAsPictures() throws Exception {
        try (var pdf = new PDDocument(); var bytes = new ByteArrayOutputStream()) {
            var box = new org.apache.pdfbox.pdmodel.common.PDRectangle(120, 200);
            pdf.addPage(new PDPage(box));
            var rotated = new PDPage(box);
            rotated.setRotation(90);
            pdf.addPage(rotated);
            pdf.save(bytes);
            try (var word = new XWPFDocument(new ByteArrayInputStream(PdfPageWriter.convert(bytes.toByteArray())))) {
                assertThat(word.getParagraphs()).hasSize(2);
                assertThat(word.getAllPictures()).hasSize(2);
                assertThat(word.getDocument().getBody().getSectPr().getPgSz().getW().toString()).isEqualTo("4000");
            }
        }
    }

    @Test
    void mapsEmbeddedVietnameseAndTexFontsToUnicode() {
        var heading = PdfWordWriter.Style.fromFont("DQOTSO+VnNimbusSansL-BoldItalic", 16);
        assertThat(heading.family()).isEqualTo("Arial");
        assertThat(heading.bold()).isTrue();
        assertThat(heading.italic()).isTrue();
        assertThat(heading.translate("Học máy")).isEqualTo("Học máy");
        assertThat(PdfWordWriter.Style.fromFont("CMSY10", 10).family()).isEqualTo("Cambria Math");
        assertThat(PdfWordWriter.Style.fromFont("dsrom10", 10).translate("R")).isEqualTo("ℝ");
        assertThat(PdfWordWriter.Style.fromFont("CMEX9", 9).translate("\uf8f1")).isEqualTo("⎧");
    }

    @Test
    @SuppressWarnings("deprecation")
    void keepsDifferentFontsOnOneLine() throws Exception {
        try (var pdf = new PDDocument(); var bytes = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            pdf.addPage(page);
            try (var stream = new PDPageContentStream(pdf, page)) {
                stream.beginText();
                stream.newLineAtOffset(50, 700);
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.TIMES_BOLD_ITALIC), 16);
                stream.showText("Title ");
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.COURIER), 10);
                stream.showText("code");
                stream.appendRawCommands("/Span << /ActualText <FEFF1EA7> >> BDC\n");
                stream.showText("ax");
                stream.appendRawCommands("EMC\n");
                stream.endText();
            }
            pdf.save(bytes);
            try (var word = new XWPFDocument(new ByteArrayInputStream(PdfWordWriter.convert(bytes.toByteArray())))) {
                var runs = word.getParagraphs().getFirst().getRuns();
                assertThat(word.getParagraphs().getFirst().getText()).endsWith("codeầ");
                assertThat(runs.getFirst().getFontFamily()).isEqualTo("Times New Roman");
                assertThat(runs.getFirst().isBold()).isTrue();
                assertThat(runs.getFirst().isItalic()).isTrue();
                assertThat(runs.getFirst().getFontSizeAsDouble()).isEqualTo(16);
                assertThat(runs.getLast().getFontFamily()).isEqualTo("Courier New");
                assertThat(runs.getLast().getFontSizeAsDouble()).isEqualTo(10);
            }
        }
    }
}
