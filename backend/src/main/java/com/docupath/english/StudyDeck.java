package com.docupath.english;

import com.docupath.document.Document;
import com.docupath.english.EnglishController.Lesson;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.type.SqlTypes;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "english_study_decks")
class StudyDeck {
    @Id
    private UUID id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "document_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Document document;

    @JdbcTypeCode(SqlTypes.JSON)
    private State state;

    protected StudyDeck() {}

    StudyDeck(Document document) {
        this.document = document;
        state = new State(null, List.of());
    }

    record Unit(String title, Lesson lesson, List<String> completed) {}

    record State(Lesson lesson, List<Card> cards, List<Unit> units, int current) {
        State(Lesson lesson, List<Card> cards) {
            this(lesson, cards, null, 0);
        }

        State {
            // Old decks kept only the latest lesson. Preserve it and its existing review cards.
            if (units == null) {
                units = lesson == null ? List.of() : List.of(new Unit(lesson.english().split("[.!?]", 2)[0],
                        lesson, List.of()));
            }
        }
    }
    enum Rating { AGAIN, HARD, GOOD, EASY }

    record Card(UUID id, String term, String meaning, int days, long dueAt) {
        Card review(Rating rating, long now) {
            int interval = switch (rating) {
                case AGAIN -> 0;
                case HARD -> Math.max(1, (int) Math.ceil(days * 1.2));
                case GOOD -> days == 0 ? 3 : days * 2;
                case EASY -> days == 0 ? 7 : Math.max(7, days * 3);
            };
            interval = Math.min(365, interval);
            var delay = interval == 0 ? Duration.ofMinutes(10) : Duration.ofDays(interval);
            return new Card(id, term, meaning, interval, now + delay.toMillis());
        }
    }

    State state() {
        return state;
    }

    void update(State value) {
        state = value;
    }
}
