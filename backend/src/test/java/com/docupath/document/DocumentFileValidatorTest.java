package com.docupath.document;

import com.docupath.common.ApiException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DocumentFileValidatorTest {

    private final DocumentFileValidator validator = new DocumentFileValidator();

    @Test
    void acceptsValidPdfAndDocx() throws Exception {
        byte[] pdfBytes = createSamplePdf();
        MockMultipartFile pdf = new MockMultipartFile("file", "slides.pdf", "application/pdf", pdfBytes);
        DocumentFileValidator.ValidatedFile validPdf = validator.validate(pdf);
        assertThat(validPdf.fileType()).isEqualTo(DocumentFileType.PDF);
        assertThat(validPdf.originalName()).isEqualTo("slides.pdf");

        byte[] docxBytes = createSampleDocx();
        MockMultipartFile docx = new MockMultipartFile(
                "file",
                "notes.docx",
                DocumentFileType.DOCX.getContentType(),
                docxBytes
        );
        DocumentFileValidator.ValidatedFile validDocx = validator.validate(docx);
        assertThat(validDocx.fileType()).isEqualTo(DocumentFileType.DOCX);
    }

    @Test
    void rejectsSpoofedPdfMagicBytesAndInvalidZipAsDocx() throws Exception {
        MockMultipartFile fakePdf = new MockMultipartFile(
                "file",
                "fake.pdf",
                "application/pdf",
                "not really a pdf".getBytes(StandardCharsets.UTF_8)
        );
        assertThatThrownBy(() -> validator.validate(fakePdf))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_REQUEST);

        ByteArrayOutputStream zipOut = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(zipOut)) {
            zos.putNextEntry(new ZipEntry("evil.txt"));
            zos.write("hello".getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();
        }
        MockMultipartFile fakeDocx = new MockMultipartFile(
                "file",
                "archive.docx",
                DocumentFileType.DOCX.getContentType(),
                zipOut.toByteArray()
        );
        assertThatThrownBy(() -> validator.validate(fakeDocx))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void rejectsWrongMimeTypeAndOversizedFile() throws Exception {
        MockMultipartFile wrongMime = new MockMultipartFile(
                "file",
                "doc.pdf",
                "text/plain",
                createSamplePdf()
        );
        assertThatThrownBy(() -> validator.validate(wrongMime))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_REQUEST);

        byte[] oversized = new byte[(int) DocumentFileValidator.MAX_FILE_SIZE_BYTES + 1];
        MockMultipartFile bigFile = new MockMultipartFile("file", "big.pdf", "application/pdf", oversized);
        assertThatThrownBy(() -> validator.validate(bigFile))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.PAYLOAD_TOO_LARGE);
    }

    private byte[] createSamplePdf() throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.addPage(new PDPage());
            doc.save(out);
            return out.toByteArray();
        }
    }

    private byte[] createSampleDocx() throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.createParagraph().createRun().setText("Sample content");
            doc.write(out);
            return out.toByteArray();
        }
    }
}
