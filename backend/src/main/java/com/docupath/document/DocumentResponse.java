package com.docupath.document;

import java.time.Instant;
import java.util.UUID;

public record DocumentResponse(
        UUID id,
        String originalName,
        DocumentFileType fileType,
        long fileSize,
        DocumentStatus status,
        int extractedCharCount,
        Instant createdAt
) {
    public static DocumentResponse from(Document doc) {
        int charCount = doc.getExtractedText() == null ? 0 : doc.getExtractedText().length();
        return new DocumentResponse(
                doc.getId(),
                doc.getOriginalName(),
                doc.getFileType(),
                doc.getFileSize(),
                doc.getStatus(),
                charCount,
                doc.getCreatedAt()
        );
    }
}
