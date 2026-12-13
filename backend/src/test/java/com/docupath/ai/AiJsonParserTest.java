package com.docupath.ai;

import com.docupath.common.ApiException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AiJsonParserTest {

    private final AiJsonParser parser = new AiJsonParser(new ObjectMapper());

    record SampleDto(String title, int count) {
    }

    @Test
    void parsesMarkdownFencedAndProseWrappedJson() {
        String fenced = """
                ```json
                { "title": "Spring Boot", "count": 5 }
                ```
                """;
        SampleDto dto1 = parser.parse(fenced, SampleDto.class);
        assertThat(dto1.title()).isEqualTo("Spring Boot");
        assertThat(dto1.count()).isEqualTo(5);

        String wrapped = "Dưới đây là kết quả:\n{\"title\":\"Java 21\",\"count\":3}\nChúc bạn học tốt!";
        SampleDto dto2 = parser.parse(wrapped, SampleDto.class);
        assertThat(dto2.title()).isEqualTo("Java 21");
        assertThat(dto2.count()).isEqualTo(3);
    }

    @Test
    void rejectsMalformedOrEmptyPayloadWithBadGateway() {
        assertThatThrownBy(() -> parser.parse("not json at all", SampleDto.class))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_GATEWAY);

        assertThatThrownBy(() -> parser.parse("{broken", SampleDto.class))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void normalizesGeminiAndOpenAiBaseUrls() {
        assertThat(OpenAiCompatibleLlmClient.normalizeBaseUrl("https://generativelanguage.googleapis.com/"))
                .isEqualTo("https://generativelanguage.googleapis.com/v1beta/openai");
        assertThat(OpenAiCompatibleLlmClient.normalizeBaseUrl("https://api.openai.com/v1/chat/completions"))
                .isEqualTo("https://api.openai.com/v1");
    }
}
