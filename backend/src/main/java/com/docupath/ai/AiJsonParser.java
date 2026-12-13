package com.docupath.ai;

import com.docupath.common.ApiException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AiJsonParser {

    private final ObjectMapper objectMapper;

    public <T> T parse(String rawResponse, Class<T> targetType) {
        String cleaned = extractJsonObject(rawResponse);
        try {
            return objectMapper.readValue(cleaned, targetType);
        } catch (JsonProcessingException ex) {
            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "AI trả về cấu trúc JSON không hợp lệ, vui lòng thử lại"
            );
        }
    }

    String extractJsonObject(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "AI trả về phản hồi rỗng");
        }

        String trimmed = raw.trim();
        // Strip ```json ... ``` or ``` ... ``` markdown code fences
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
            trimmed = trimmed.trim();
        }

        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start < 0 || end <= start) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Không tìm thấy đối tượng JSON hợp lệ trong phản hồi AI");
        }
        return trimmed.substring(start, end + 1);
    }
}
