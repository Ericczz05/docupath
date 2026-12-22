package com.docupath.converter;

import com.docupath.auth.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RestController
@RequestMapping("/api/converter")
@RequiredArgsConstructor
public class ConverterController {

    private final ConverterService converterService;

    @PostMapping("/pdf-to-docx")
    public ResponseEntity<byte[]> pdfToDocx(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestParam(defaultValue = "false") boolean preserveLayout,
            @RequestParam(value = "documentId", required = false) UUID documentId
    ) {
        ConverterService.ConvertedFile result = converterService.pdfToDocx(principal.id(), file, documentId, preserveLayout);
        return buildFileResponse(result);
    }

    @PostMapping("/docx-to-pdf")
    public ResponseEntity<byte[]> docxToPdf(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "documentId", required = false) UUID documentId
    ) {
        ConverterService.ConvertedFile result = converterService.docxToPdf(principal.id(), file, documentId);
        return buildFileResponse(result);
    }

    public static ResponseEntity<byte[]> buildFileResponse(ConverterService.ConvertedFile file) {
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(file.fileName(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType(file.contentType()))
                .body(file.content());
    }
}
