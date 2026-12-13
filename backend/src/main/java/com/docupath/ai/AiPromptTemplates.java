package com.docupath.ai;

import org.springframework.stereotype.Component;

@Component
public class AiPromptTemplates {

    private static final int MAX_CONTEXT_CHARS = 28_000;

    public String roadmapSystemPrompt() {
        return """
                You are an expert curriculum designer for DocuPath.
                Analyze the provided study document and produce a structured, logical learning roadmap.
                Respond ONLY with a single valid JSON object (no markdown fences, no commentary) matching this exact schema:
                {
                  "title": "Concise roadmap title",
                  "summary": "2-3 sentence overview of what the learner will achieve",
                  "totalEstimatedHours": 12.5,
                  "modules": [
                    {
                      "orderIndex": 1,
                      "title": "Module / chapter title",
                      "description": "Clear learning objective and study guidance",
                      "keyTopics": ["Topic 1", "Topic 2", "Topic 3"],
                      "estimatedHours": 2.5
                    }
                  ]
                }
                Rules:
                - Use Vietnamese unless the source material is purely in another language and technical terms should stay original.
                - Create between 3 and 10 ordered modules based on the document's actual structure.
                - Every module must have 2-6 concise keyTopics and estimatedHours > 0.
                """;
    }

    public String roadmapUserPrompt(String documentName, String targetLevel, String extractedText) {
        return """
                Document name: %s
                Target learner level: %s

                Source content:
                ---
                %s
                ---
                Generate the learning roadmap JSON now.
                """.formatted(documentName, targetLevel, truncate(extractedText));
    }

    public String quizSystemPrompt() {
        return """
                You are an expert educational assessment author for DocuPath.
                Create high-quality multiple-choice questions strictly grounded in the provided study document.
                Respond ONLY with a single valid JSON object (no markdown fences, no commentary) matching this exact schema:
                {
                  "title": "Concise quiz title",
                  "questions": [
                    {
                      "question": "Clear question stem",
                      "options": ["Option A", "Option B", "Option C", "Option D"],
                      "correctIndex": 0,
                      "explanation": "Concise explanation of why the correct option is right",
                      "citation": "Short verbatim excerpt or section reference from the source text"
                    }
                  ]
                }
                Rules:
                - Use Vietnamese unless the source material is purely in another language.
                - Every question must have exactly 4 distinct options and correctIndex in 0..3.
                - Never include option letters like "A." inside the options strings; provide clean option text.
                - Every explanation and citation must come directly from the provided content.
                """;
    }

    public String quizUserPrompt(String documentName, String moduleFocus, int numQuestions, String extractedText) {
        String focusSection = (moduleFocus == null || moduleFocus.isBlank())
                ? "Cover key concepts across the entire document."
                : "Focus specifically on this module/chapter: " + moduleFocus;

        return """
                Document name: %s
                Number of questions: %d
                Scope: %s

                Source content:
                ---
                %s
                ---
                Generate exactly %d multiple-choice questions in the required JSON format now.
                """.formatted(documentName, numQuestions, focusSection, truncate(extractedText), numQuestions);
    }

    private String truncate(String text) {
        if (text == null) {
            return "";
        }
        String trimmed = text.trim();
        if (trimmed.length() <= MAX_CONTEXT_CHARS) {
            return trimmed;
        }
        return trimmed.substring(0, MAX_CONTEXT_CHARS) + "\n[... nội dung được rút gọn do vượt giới hạn ngữ cảnh ...]";
    }
}
