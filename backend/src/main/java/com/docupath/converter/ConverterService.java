package com.docupath.converter;

import com.docupath.common.ApiException;
import com.docupath.document.Document;
import com.docupath.document.DocumentFileType;
import com.docupath.document.DocumentFileValidator;
import com.docupath.document.DocumentService;
import lombok.RequiredArgsConstructor;
import org.apache.poi.xwpf.usermodel.IBodyElement;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConverterService {

    private final DocumentFileValidator fileValidator;
    private final DocumentService documentService;
    private final DocumentExportWriter exportWriter;

    public record ConvertedFile(String fileName, String contentType, byte[] content) {
    }

    public ConvertedFile pdfToDocx(UUID userId, MultipartFile file, UUID documentId, boolean preserveLayout) {
        SourcePayload source = resolveSource(userId, file, documentId, DocumentFileType.PDF);
        byte[] docxBytes = preserveLayout ? PdfPageWriter.convert(source.bytes()) : PdfWordWriter.convert(source.bytes());
        return new ConvertedFile(
                replaceExtension(source.originalName(), ".docx"),
                DocumentFileType.DOCX.getContentType(),
                docxBytes
        );
    }

    public ConvertedFile docxToPdf(UUID userId, MultipartFile file, UUID documentId) {
        SourcePayload source = resolveSource(userId, file, documentId, DocumentFileType.DOCX);
        List<String> lines = extractDocxLines(source.bytes());
        byte[] pdfBytes = exportWriter.writePdf(null, null, List.of(new ExportSection(null, lines)));
        return new ConvertedFile(
                replaceExtension(source.originalName(), ".pdf"),
                DocumentFileType.PDF.getContentType(),
                pdfBytes
        );
    }

    public ConvertedFile exportDocument(String baseName, String format, String title, String subtitle, List<ExportSection> sections) {
        String normalized = format == null ? "pdf" : format.trim().toLowerCase();
        return switch (normalized) {
            case "pdf" -> new ConvertedFile(
                    sanitizeBaseName(baseName) + ".pdf",
                    DocumentFileType.PDF.getContentType(),
                    exportWriter.writePdf(title, subtitle, sections)
            );
            case "docx" -> new ConvertedFile(
                    sanitizeBaseName(baseName) + ".docx",
                    DocumentFileType.DOCX.getContentType(),
                    exportWriter.writeDocx(title, subtitle, sections)
            );
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Định dạng xuất chỉ hỗ trợ pdf hoặc docx");
        };
    }

    private SourcePayload resolveSource(
            UUID userId,
            MultipartFile file,
            UUID documentId,
            DocumentFileType expectedType
    ) {
        if (file != null && !file.isEmpty()) {
            DocumentFileValidator.ValidatedFile validated = fileValidator.validate(
                    file,
                    expectedType,
                    DocumentFileValidator.MAX_CONVERTER_FILE_SIZE_BYTES
            );
            return new SourcePayload(validated.originalName(), validated.bytes());
        }
        if (documentId != null) {
            Document doc = documentService.getOwnedDocument(documentId, userId);
            if (doc.getFileType() != expectedType) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "Tài liệu được chọn phải có định dạng " + expectedType.getExtension()
                );
            }
            DocumentService.DownloadedDocument downloaded = documentService.download(documentId, userId);
            return new SourcePayload(downloaded.originalName(), downloaded.content());
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Vui lòng tải lên tệp hoặc cung cấp documentId để chuyển đổi");
    }


    private List<String> extractDocxLines(byte[] docxBytes) {
        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(docxBytes))) {
            List<String> lines = new ArrayList<>();
            for (IBodyElement element : doc.getBodyElements()) {
                if (element instanceof XWPFParagraph paragraph) {
                    String text = paragraph.getText();
                    if (text != null && !text.isBlank()) {
                        lines.add(text.trim());
                    }
                } else if (element instanceof XWPFTable table) {
                    for (XWPFTableRow row : table.getRows()) {
                        String rowText = row.getTableCells().stream()
                                .map(cell -> cell.getText() == null ? "" : cell.getText().trim())
                                .filter(s -> !s.isEmpty())
                                .collect(Collectors.joining(" | "));
                        if (!rowText.isBlank()) {
                            lines.add(rowText);
                        }
                    }
                }
            }
            if (lines.isEmpty()) {
                lines.add("(Tài liệu DOCX không có nội dung văn bản)");
            }
            return lines;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể đọc nội dung tệp DOCX để chuyển đổi");
        }
    }

    private String replaceExtension(String originalName, String newExtension) {
        int lastDot = originalName.lastIndexOf('.');
        String base = lastDot > 0 ? originalName.substring(0, lastDot) : originalName;
        return base + newExtension;
    }

    private String sanitizeBaseName(String name) {
        if (name == null || name.isBlank()) {
            return "docupath-export";
        }
        String cleaned = name.replaceAll("[\\\\/:*?\"<>|]", "-").trim();
        return cleaned.isEmpty() ? "docupath-export" : cleaned;
    }

    private record SourcePayload(String originalName, byte[] bytes) {
    }
}
