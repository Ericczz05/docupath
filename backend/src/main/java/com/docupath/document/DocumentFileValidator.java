package com.docupath.document;

import com.docupath.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Component
public class DocumentFileValidator {

    public static final long MAX_FILE_SIZE_BYTES = 15L * 1024 * 1024;
    public static final long MAX_CONVERTER_FILE_SIZE_BYTES = 500L * 1024 * 1024;

    private static final byte[] PDF_MAGIC = "%PDF-".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] ZIP_MAGIC = new byte[]{0x50, 0x4B, 0x03, 0x04};

    private static final Set<String> ALLOWED_PDF_MIME = Set.of(
            "application/pdf",
            "application/x-pdf",
            "application/octet-stream"
    );

    private static final Set<String> ALLOWED_DOCX_MIME = Set.of(
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/octet-stream"
    );

    public record ValidatedFile(String originalName, DocumentFileType fileType, byte[] bytes) {
    }

    public ValidatedFile validate(MultipartFile file) {
        return validate(file, null, MAX_FILE_SIZE_BYTES);
    }

    public ValidatedFile validate(MultipartFile file, DocumentFileType expectedType) {
        return validate(file, expectedType, MAX_FILE_SIZE_BYTES);
    }

    public ValidatedFile validate(MultipartFile file, DocumentFileType expectedType, long maxSizeBytes) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tệp để tải lên");
        }
        long maxMb = Math.max(1, maxSizeBytes / (1024 * 1024));
        if (file.getSize() > maxSizeBytes) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Kích thước tệp vượt quá giới hạn tối đa " + maxMb + "MB");
        }

        String originalName = sanitizeFilename(file.getOriginalFilename());
        DocumentFileType detectedByExt = detectByExtension(originalName);
        if (expectedType != null && detectedByExt != expectedType) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ chấp nhận tệp định dạng " + expectedType.getExtension()
            );
        }

        String contentType = normalizeContentType(file.getContentType());
        validateContentType(detectedByExt, contentType);

        byte[] bytes = readBytes(file);
        if (bytes.length == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Tệp rỗng, không thể xử lý");
        }
        if (bytes.length > maxSizeBytes) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Kích thước tệp vượt quá giới hạn tối đa " + maxMb + "MB");
        }

        validateMagicBytes(detectedByExt, bytes);
        return new ValidatedFile(originalName, detectedByExt, bytes);
    }

    private String sanitizeFilename(String rawName) {
        if (rawName == null || rawName.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Tên tệp không hợp lệ");
        }
        String normalized = rawName.replace('\\', '/');
        int lastSlash = normalized.lastIndexOf('/');
        String baseName = (lastSlash >= 0 ? normalized.substring(lastSlash + 1) : normalized).trim();
        if (baseName.isBlank() || baseName.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Tên tệp không hợp lệ");
        }
        return baseName;
    }

    private DocumentFileType detectByExtension(String filename) {
        String lower = filename.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".pdf")) {
            return DocumentFileType.PDF;
        }
        if (lower.endsWith(".docx")) {
            return DocumentFileType.DOCX;
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ định dạng .pdf và .docx");
    }

    private String normalizeContentType(String contentType) {
        if (contentType == null || contentType.isBlank()) {
            return "";
        }
        int semicolon = contentType.indexOf(';');
        String mainType = semicolon >= 0 ? contentType.substring(0, semicolon) : contentType;
        return mainType.trim().toLowerCase(Locale.ROOT);
    }

    private void validateContentType(DocumentFileType type, String contentType) {
        if (contentType.isEmpty()) {
            return;
        }
        Set<String> allowed = type == DocumentFileType.PDF ? ALLOWED_PDF_MIME : ALLOWED_DOCX_MIME;
        if (!allowed.contains(contentType)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Content-Type không khớp với định dạng tệp " + type.getExtension()
            );
        }
    }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể đọc nội dung tệp tải lên");
        }
    }

    private void validateMagicBytes(DocumentFileType type, byte[] bytes) {
        if (type == DocumentFileType.PDF) {
            if (!startsWith(bytes, PDF_MAGIC)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Nội dung tệp không phải PDF hợp lệ");
            }
            return;
        }
        if (!startsWith(bytes, ZIP_MAGIC) || !containsDocxStructure(bytes)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Nội dung tệp không phải DOCX hợp lệ");
        }
    }

    private boolean startsWith(byte[] data, byte[] prefix) {
        if (data.length < prefix.length) {
            return false;
        }
        for (int i = 0; i < prefix.length; i++) {
            if (data[i] != prefix[i]) {
                return false;
            }
        }
        return true;
    }

    private boolean containsDocxStructure(byte[] bytes) {
        boolean hasContentTypes = false;
        boolean hasWordDocument = false;
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(bytes))) {
            ZipEntry entry;
            int entriesChecked = 0;
            while ((entry = zis.getNextEntry()) != null && entriesChecked < 500) {
                entriesChecked++;
                String name = entry.getName();
                if ("[Content_Types].xml".equals(name)) {
                    hasContentTypes = true;
                } else if ("word/document.xml".equals(name)) {
                    hasWordDocument = true;
                }
                if (hasContentTypes && hasWordDocument) {
                    return true;
                }
            }
        } catch (IOException ex) {
            return false;
        }
        return false;
    }
}
