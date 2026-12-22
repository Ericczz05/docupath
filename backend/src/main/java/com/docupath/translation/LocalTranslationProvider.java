package com.docupath.translation;

import com.docupath.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.translation.provider", havingValue = "local", matchIfMissing = true)
class LocalTranslationProvider implements TranslationProvider {
    private record Batch(List<String> segments, String sourceLang, String targetLang) {}
    private record Result(List<String> translations) {}

    private final RestClient client;

    LocalTranslationProvider(@Value("${app.translation.local-url}") String url) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofMinutes(5));
        client = RestClient.builder().baseUrl(url).requestFactory(factory).build();
    }

    @Override
    public List<String> translate(List<String> segments, String sourceLang, String targetLang) {
        try {
            Result result = client.post().uri("/translate")
                    .body(new Batch(segments, sourceLang, targetLang))
                    .retrieve().body(Result.class);
            return result == null ? null : result.translations();
        } catch (ResourceAccessException ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Dịch vụ NLLB chưa phản hồi. Kiểm tra Docker và đợi mô hình tải xong rồi thử lại.");
        } catch (RestClientException ex) {
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "NLLB không dịch được nội dung. Hãy thử chia nhỏ tài liệu.");
        }
    }
}
