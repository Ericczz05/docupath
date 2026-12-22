package com.docupath.english;

import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.common.ApiException;
import com.docupath.document.*;
import com.docupath.english.EnglishController.Lesson;
import com.docupath.english.EnglishController.Word;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static com.docupath.english.StudyDeck.Rating.*;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class StudyServiceTest {
    @Autowired StudyService study;
    @Autowired UserRepository users;
    @Autowired DocumentRepository documents;
    @Autowired StudyDeckRepository decks;

    @Test
    void persistsScheduleAndProtectsDocumentOwnership() {
        var user = users.save(User.builder().email(UUID.randomUUID() + "@example.org")
                .passwordHash("test").fullName("Test").build());
        var uid = user.getId();
        var id = documents.save(Document.builder().user(user).originalName("study.pdf")
                .fileType(DocumentFileType.PDF).storageKey(UUID.randomUUID().toString()).build()).getId();
        var lesson = new Lesson("Buy tickets.", "Mua vé.", List.of(new Word("Buy", "Mua")));
        study.saveLesson(id, uid, lesson);
        var card = study.load(id, uid).cards().getFirst();
        assertThatThrownBy(() -> study.load(id, UUID.randomUUID())).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> study.review(id, UUID.randomUUID(), card.id(), GOOD)).isInstanceOf(ApiException.class);
        study.review(id, uid, card.id(), GOOD);
        assertThatThrownBy(() -> study.review(id, uid, card.id(), GOOD)).isInstanceOf(ApiException.class);
        study.saveLesson(id, uid, lesson);
        var state = study.load(id, uid);
        assertThat(state.lesson()).isEqualTo(lesson);
        assertThat(state.cards()).hasSize(1);
        assertThat(state.cards().getFirst().days()).isEqualTo(3);
        documents.deleteById(id);
        assertThat(decks.existsById(id)).isFalse();
    }

    @Test
    void intervalsGrowAndForgottenCardsRestart() {
        var card = new StudyDeck.Card(UUID.randomUUID(), "buy", "mua", 0, 0);
        assertThat(card.review(HARD, 0).days()).isEqualTo(1);
        assertThat(card.review(EASY, 0).days()).isEqualTo(7);
        var learned = card.review(GOOD, 0).review(GOOD, 0);
        assertThat(learned.days()).isEqualTo(6);
        assertThat(learned.review(AGAIN, 0).dueAt()).isEqualTo(Duration.ofMinutes(10).toMillis());
    }
}
