package com.docupath.ai;

public interface LlmClient {

    String completeJson(String systemPrompt, String userPrompt);
}
