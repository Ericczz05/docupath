package com.docupath.translation;

import com.docupath.common.ApiException;
import com.docupath.converter.ConverterService;
import com.docupath.document.DocumentFileValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class TranslationService {

    private final DocumentFileValidator fileValidator;
    private final DocxLayoutTranslator docxTranslator;
    private final PdfLayoutTranslator pdfTranslator;

    public ConverterService.ConvertedFile translate(MultipartFile file, String sourceLang, String targetLang) {
        String source = normalizeLanguage(sourceLang, "sourceLang");
        String target = normalizeLanguage(targetLang, "targetLang");
        if (source.equals(target)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Ngôn ngữ nguồn và ngôn ngữ đích phải khác nhau");
        }

        DocumentFileValidator.ValidatedFile validated = fileValidator.validate(
                file, null, DocumentFileValidator.MAX_FILE_SIZE_BYTES);
        byte[] translated = switch (validated.fileType()) {
            case DOCX -> docxTranslator.translate(validated.bytes(), source, target);
            case PDF -> pdfTranslator.translate(validated.bytes(), source, target);
        };
        if (translated == null || translated.length == 0) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Không thể tạo tệp đã dịch");
        }

        String originalName = validated.originalName();
        int dot = originalName.lastIndexOf('.');
        String base = dot > 0 ? originalName.substring(0, dot) : originalName;
        String fileName = base + "-" + target + validated.fileType().getExtension();
        return new ConverterService.ConvertedFile(fileName, validated.fileType().getContentType(), translated);
    }

    private String normalizeLanguage(String raw, String paramName) {
        if (raw == null || raw.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Thiếu tham số " + paramName);
        }
        String language = raw.trim().toLowerCase(Locale.ROOT);
        if (!language.equals("vi") && !language.equals("en")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ dịch giữa tiếng Việt (vi) và tiếng Anh (en)");
        }
        return language;
    }
}
