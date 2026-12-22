package com.docupath.english;

import com.docupath.common.ApiException;
import com.docupath.document.DocumentService;
import com.docupath.english.EnglishController.Lesson;
import com.docupath.english.StudyDeck.Card;
import com.docupath.english.StudyDeck.Rating;
import com.docupath.english.StudyDeck.State;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class StudyService {
    private final StudyDeckRepository decks;
    private final DocumentService documents;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public State load(UUID documentId, UUID userId) {
        documents.getOwnedDocument(documentId, userId);
        return decks.findById(documentId).map(StudyDeck::state).orElse(new State(null, List.of()));
    }

    private StudyDeck lockDeck(UUID documentId, UUID userId) {
        var document = documents.getOwnedDocument(documentId, userId);
        entityManager.lock(document, LockModeType.PESSIMISTIC_WRITE);
        return decks.findById(documentId).orElseGet(() -> new StudyDeck(document));
    }

    @Transactional
    public void saveLesson(UUID documentId, UUID userId, Lesson lesson) {
        var deck = lockDeck(documentId, userId);
        var cards = new ArrayList<>(deck.state().cards());
        for (var word : lesson.words()) {
            if (cards.stream().noneMatch(c -> c.term().equalsIgnoreCase(word.term())
                    && c.meaning().equalsIgnoreCase(word.meaning()))) {
                cards.add(new Card(UUID.randomUUID(), word.term(), word.meaning(), 0, 0));
            }
        }
        deck.update(new State(lesson, cards));
        decks.save(deck);
    }

    @Transactional
    public State review(UUID documentId, UUID userId, UUID cardId, Rating rating) {
        var deck = lockDeck(documentId, userId);
        var cards = new ArrayList<>(deck.state().cards());
        var card = cards.stream().filter(c -> c.id().equals(cardId)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy thẻ ôn tập"));
        long now = System.currentTimeMillis();
        if (card.dueAt() > now) {
            throw new ApiException(HttpStatus.CONFLICT, "Thẻ này chưa đến hạn ôn lại.");
        }
        cards.remove(card);
        cards.add(card.review(rating, now));
        cards.sort(Comparator.comparingLong(Card::dueAt));
        deck.update(new State(deck.state().lesson(), cards));
        return deck.state();
    }
}
