package com.docupath.translation;

import com.docupath.converter.ConverterController;
import com.docupath.converter.ConverterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/converter")
@RequiredArgsConstructor
public class TranslationController {

    private final TranslationService translationService;

    @PostMapping("/translate")
    public ResponseEntity<byte[]> translate(
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestParam(defaultValue = "vi") String sourceLang,
            @RequestParam(defaultValue = "en") String targetLang
    ) {
        ConverterService.ConvertedFile result = translationService.translate(file, sourceLang, targetLang);
        return ConverterController.buildFileResponse(result);
    }
}
