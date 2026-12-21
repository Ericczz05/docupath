package com.docupath.ai;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DocumentContextTest {

    @Test
    void overviewSamplesPassagesThroughTheEndOfALongDocument() {
        String text = "Mở đầu tài liệu.\n" + "Nội dung thân bài. ".repeat(3_000) + "\nTổng kết tài liệu.";

        String prompt = new AiPromptTemplates().roadmapUserPrompt("Tài liệu", "beginner", text);

        assertThat(prompt).contains("Mở đầu tài liệu.", "Tổng kết tài liệu.", "[Next source passage]");
        assertThat(prompt.length()).isLessThan(28_000);
    }

    @Test
    void findsLateChapterByTopicWhenNumberedHeadingsAreMissing() {
        String before = "Khái niệm cơ bản. ".repeat(2_000);
        String quote = "Bộ lập lịch phân phối công việc.";
        String text = before + "\nBộ lập\nlịch phân phối công việc.";

        List<String> passages = DocumentContext.forChapter(text, "Điều phối", List.of("bộ lập lịch"));

        assertThat(passages).hasSize(1);
        assertThat(DocumentContext.containsQuote(passages, quote)).isTrue();
        assertThat(DocumentContext.containsQuote(passages, "Một trích dẫn không có thật")).isFalse();
        assertThat(DocumentContext.forChapter(text, "Hóa học", List.of("phản ứng"))).isEmpty();
    }
}
