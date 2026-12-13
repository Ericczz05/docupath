package com.docupath.document;

import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.common.ApiException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final DocumentFileValidator fileValidator;
    private final DocumentTextExtractor textExtractor;
    private final ObjectStorageService storageService;

    public record DownloadedDocument(String originalName, DocumentFileType fileType, byte[] content) {
    }

    @Transactional
    public DocumentResponse upload(UUID userId, MultipartFile file) {
        DocumentFileValidator.ValidatedFile validated = fileValidator.validate(file);
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));

        String storageKey = buildStorageKey(userId, validated.fileType());
        storageService.upload(storageKey, validated.bytes(), validated.fileType().getContentType());

        String extractedText = null;
        DocumentStatus status = DocumentStatus.UPLOADED;
        try {
            String text = textExtractor.extract(validated.fileType(), validated.bytes());
            if (!text.isBlank()) {
                extractedText = text;
                status = DocumentStatus.EXTRACTED;
            } else {
                status = DocumentStatus.FAILED;
            }
        } catch (Exception ex) {
            log.warn("Failed to extract text for file {}: {}", validated.originalName(), ex.getMessage());
            status = DocumentStatus.FAILED;
        }

        Document document = Document.builder()
                .user(owner)
                .originalName(validated.originalName())
                .fileType(validated.fileType())
                .fileSize(validated.bytes().length)
                .storageKey(storageKey)
                .extractedText(extractedText)
                .status(status)
                .build();

        try {
            Document saved = documentRepository.save(document);
            return DocumentResponse.from(saved);
        } catch (RuntimeException ex) {
            // Avoid orphaned objects in MinIO when DB save fails
            try {
                storageService.delete(storageKey);
            } catch (Exception cleanupEx) {
                log.warn("Failed to cleanup MinIO object {} after DB error", storageKey, cleanupEx);
            }
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> listByUser(UUID userId) {
        return documentRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(DocumentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public Document getOwnedDocument(UUID documentId, UUID userId) {
        return documentRepository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu"));
    }

    @Transactional(readOnly = true)
    public DownloadedDocument download(UUID documentId, UUID userId) {
        Document document = getOwnedDocument(documentId, userId);
        byte[] content = storageService.download(document.getStorageKey());
        return new DownloadedDocument(document.getOriginalName(), document.getFileType(), content);
    }

    @Transactional
    public void delete(UUID documentId, UUID userId) {
        Document document = getOwnedDocument(documentId, userId);
        documentRepository.delete(document);
        documentRepository.flush();
        storageService.delete(document.getStorageKey());
    }

    private String buildStorageKey(UUID userId, DocumentFileType fileType) {
        return "users/" + userId + "/" + UUID.randomUUID() + fileType.getExtension();
    }
}
