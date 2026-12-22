package com.docupath.translation;

import com.docupath.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class TranslationBatchTranslator {

    static final int MAX_BATCH_ITEMS = 20;
    static final int MAX_BATCH_CHARS = 6000;
    static final int MAX_TOTAL_CHARS = 150_000;
    private static final Pattern LETTER = Pattern.compile("\\p{L}");

    private final TranslationProvider provider;

    /**
     * Dịch các đoạn văn theo lô và trả về đúng thứ tự ban đầu. Đoạn không có chữ cái
     * (số, dấu câu, khoảng trắng) được giữ nguyên; khoảng trắng đầu/cuối cũng được giữ.
     */
    public List<String> translateAll(List<String> segments, String sourceLang, String targetLang) {
        if (segments == null || segments.isEmpty()) {
            return List.of();
        }

        Map<String, String> uniqueTexts = new LinkedHashMap<>();
        int totalChars = 0;
        for (String raw : segments) {
            String text = raw == null ? "" : raw.strip();
            if (!needsTranslation(text)) {
                continue;
            }
            totalChars += text.length();
            if (totalChars > MAX_TOTAL_CHARS) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE,
                        "Tài liệu có quá nhiều chữ để dịch (tối đa " + MAX_TOTAL_CHARS + " ký tự). Hãy chia nhỏ tệp.");
            }
            uniqueTexts.putIfAbsent(text, null);
        }

        List<String> pending = new ArrayList<>(uniqueTexts.keySet());
        int cursor = 0;
        while (cursor < pending.size()) {
            List<String> batch = new ArrayList<>();
            int batchChars = 0;
            while (cursor < pending.size() && batch.size() < MAX_BATCH_ITEMS) {
                String next = pending.get(cursor);
                if (!batch.isEmpty() && batchChars + next.length() > MAX_BATCH_CHARS) {
                    break;
                }
                batch.add(next);
                batchChars += next.length();
                cursor++;
            }

            List<String> translated = translateBatch(batch, sourceLang, targetLang);
            for (int i = 0; i < batch.size(); i++) {
                uniqueTexts.put(batch.get(i), translated.get(i).strip());
            }
        }

        List<String> result = new ArrayList<>(segments.size());
        for (String raw : segments) {
            String text = raw == null ? "" : raw.strip();
            if (!needsTranslation(text)) {
                result.add(raw == null ? "" : raw);
                continue;
            }
            String translated = uniqueTexts.get(text);
            if (translated == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Bản dịch bị thiếu một đoạn văn");
            }
            int offset = raw.indexOf(text);
            result.add(raw.substring(0, offset) + translated + raw.substring(offset + text.length()));
        }
        return result;
    }

    private List<String> translateBatch(List<String> batch, String sourceLang, String targetLang) {
        List<String> translations = provider.translate(batch, sourceLang, targetLang);
        if (translations == null || translations.size() != batch.size()
                || translations.stream().anyMatch(item -> item == null || item.isBlank())) {
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "Dịch vụ dịch trả về bản dịch không đầy đủ hoặc sai cấu trúc. Vui lòng thử lại.");
        }
        return translations;
    }

    private boolean needsTranslation(String text) {
        return !text.isEmpty() && LETTER.matcher(text).find();
    }

}
