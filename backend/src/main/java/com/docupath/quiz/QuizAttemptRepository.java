package com.docupath.quiz;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {

    List<QuizAttempt> findByQuizIdAndUserIdOrderBySubmittedAtDesc(UUID quizId, UUID userId);

    Optional<QuizAttempt> findByIdAndQuizIdAndUserId(UUID id, UUID quizId, UUID userId);

    List<QuizAttempt> findByUserIdOrderBySubmittedAtDesc(UUID userId);
}
