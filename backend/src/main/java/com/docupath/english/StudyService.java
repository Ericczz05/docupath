package com.docupath.english;

import com.docupath.common.ApiException;
import com.docupath.document.DocumentService;
import com.docupath.english.EnglishController.Lesson;
import com.docupath.english.StudyDeck.Card;
import com.docupath.english.StudyDeck.Rating;
import com.docupath.english.StudyDeck.State;
import com.docupath.english.StudyDeck.Unit;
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
        saveUnits(documentId, userId, List.of(new Unit(lesson.english().split("[.!?]", 2)[0], lesson, List.of())));
    }

    @Transactional
    public State saveUnits(UUID documentId, UUID userId, List<Unit> additions) {
        var deck = lockDeck(documentId, userId);
        var cards = new ArrayList<>(deck.state().cards());
        var units = new ArrayList<>(deck.state().units());
        for (var unit : additions) {
            if (units.stream().anyMatch(item -> item.lesson().english().strip()
                    .equalsIgnoreCase(unit.lesson().english().strip()))) continue;
            units.add(unit);
            for (var word : unit.lesson().words()) {
                if (cards.stream().noneMatch(c -> c.term().equalsIgnoreCase(word.term())
                        && c.meaning().equalsIgnoreCase(word.meaning()))) {
                    cards.add(new Card(UUID.randomUUID(), word.term(), word.meaning(), 0, 0));
                }
            }
        }
        deck.update(new State(units.getLast().lesson(), cards, units, deck.state().current()));
        decks.save(deck);
        return deck.state();
    }

    @Transactional
    public State progress(UUID documentId, UUID userId, int index, String task) {
        var deck = lockDeck(documentId, userId);
        var state = deck.state();
        var units = new ArrayList<>(state.units());
        if (index < 0 || index >= units.size()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bài học");
        }
        var unit = units.get(index);
        if (task != null && !unit.completed().contains(task)) {
            if (!task.matches("(word|gap|order):(0|[1-9][0-9]{0,3})")
                    || Integer.parseInt(task.split(":")[1]) >= (task.startsWith("word:")
                    ? unit.lesson().words().size() : unit.lesson().english().length())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Bài tập không hợp lệ");
            }
            var done = new ArrayList<>(unit.completed());
            done.add(task);
            units.set(index, new Unit(unit.title(), unit.lesson(), done));
        }
        deck.update(new State(state.lesson(), state.cards(), units, index));
        return deck.state();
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
        deck.update(new State(deck.state().lesson(), cards, deck.state().units(), deck.state().current()));
        return deck.state();
    }
}
