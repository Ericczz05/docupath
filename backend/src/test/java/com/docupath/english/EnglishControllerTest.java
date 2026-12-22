package com.docupath.english;

import com.docupath.ai.AiJsonParser;
import com.docupath.ai.LlmClient;
import com.docupath.auth.UserPrincipal;
import com.docupath.common.ApiException;
import com.docupath.document.Document;
import com.docupath.document.DocumentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class EnglishControllerTest {
    @Test
    void requiresFourDistinctChoicesFromThePassage() {
        var documents = mock(DocumentService.class);
        var user = new UserPrincipal(UUID.randomUUID(), "", "", "");
        var id = UUID.randomUUID();
        when(documents.getOwnedDocument(id, user.id())).thenReturn(Document.builder().extractedText("Travel").build());
        String json = """
                {"english":"Buy a train ticket today","vietnamese":"Mua vé tàu hôm nay","words":[
                  {"term":"Buy","meaning":"mua"},{"term":"train","meaning":"tàu"},
                  {"term":"ticket","meaning":"vé"},{"term":"today","meaning":"hôm nay"},
                  {"term":"buy","meaning":"mua lại"},{"term":"car","meaning":"xe"}]}
                """;
        LlmClient client = (system, prompt) -> json;
        var parser = new AiJsonParser(new ObjectMapper());
        var study = mock(StudyService.class);
        assertThat(new EnglishController(documents, client, parser, study).createLesson(user, id).words()).hasSize(4);
        LlmClient duplicate = (system, prompt) -> json.replace("hôm nay", "vé");
        assertThatThrownBy(() -> new EnglishController(documents, duplicate, parser, study).createLesson(user, id))
                .isInstanceOf(ApiException.class);
    }
}
