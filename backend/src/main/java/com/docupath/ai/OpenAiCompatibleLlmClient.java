package com.docupath.ai;

import com.docupath.common.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class OpenAiCompatibleLlmClient implements LlmClient {

    private static final int MAX_ATTEMPTS = 3;
    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public OpenAiCompatibleLlmClient(
            @Value("${app.ai.base-url}") String baseUrl,
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.model}") String model
    ) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Duration.ofSeconds(10).toMillis());
        requestFactory.setReadTimeout((int) Duration.ofSeconds(60).toMillis());

        String normalizedBase = normalizeBaseUrl(baseUrl);
        this.restClient = RestClient.builder()
                .baseUrl(normalizedBase)
                .requestFactory(requestFactory)
                .build();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;
    }

    static String normalizeBaseUrl(String rawBaseUrl) {
        String url = rawBaseUrl == null ? "" : rawBaseUrl.trim();
        while (url.endsWith("/")) {
            url = url.substring(0, url.length() - 1);
        }
        if (url.endsWith("/chat/completions")) {
            url = url.substring(0, url.length() - "/chat/completions".length());
        }
        if (url.equalsIgnoreCase("https://generativelanguage.googleapis.com")) {
            return url + "/v1beta/openai";
        }
        return url;
    }

    @Override
    public String completeJson(String systemPrompt, String userPrompt) {
        if (apiKey.isBlank() || apiKey.startsWith("replace_with_")) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình AI_API_KEY trên máy chủ. Vui lòng cập nhật biến môi trường AI_API_KEY trong .env"
            );
        }

        Map<String, Object> body = Map.of(
                "model", model,
                "temperature", 0.3,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        try {
            JsonNode response = requestCompletion(body);

            if (response == null
                    || !response.has("choices")
                    || response.get("choices").isEmpty()
                    || !response.get("choices").get(0).path("message").has("content")) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "AI không trả về nội dung hợp lệ");
            }
            return response.get("choices").get(0).path("message").path("content").asText();
        } catch (ApiException ex) {
            throw ex;
        } catch (RestClientResponseException ex) {
            log.error("LLM API returned HTTP {}", ex.getStatusCode().value());
            if (ex.getStatusCode().value() == 503) {
                throw unavailable();
            }
            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Dịch vụ AI trả về lỗi (HTTP " + ex.getStatusCode().value() + "). Vui lòng kiểm tra AI_API_KEY và AI_MODEL"
            );
        } catch (ResourceAccessException ex) {
            log.error("LLM API connection error: {}", ex.getMessage());
            throw new ApiException(HttpStatus.GATEWAY_TIMEOUT, "Không thể kết nối hoặc quá thời gian chờ dịch vụ AI");
        }
    }

    private JsonNode requestCompletion(Map<String, Object> body) {
        for (int attempt = 1; ; attempt++) {
            try {
                return restClient.post()
                        .uri("/chat/completions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(JsonNode.class);
            } catch (RestClientResponseException ex) {
                if (ex.getStatusCode().value() != 503 || attempt >= MAX_ATTEMPTS) {
                    throw ex;
                }
                long delay = 1L << attempt;
                log.warn("LLM HTTP 503, retrying in {}s (attempt {}/{})", delay, attempt + 1, MAX_ATTEMPTS);
                try {
                    Thread.sleep(Duration.ofSeconds(delay));
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw unavailable();
                }
            }
        }
    }

    private ApiException unavailable() {
        return new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                "Dịch vụ AI tạm thời không khả dụng (HTTP 503). Vui lòng thử lại sau ít phút.");
    }
}
