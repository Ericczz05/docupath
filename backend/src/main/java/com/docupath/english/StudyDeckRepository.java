package com.docupath.english;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

interface StudyDeckRepository extends JpaRepository<StudyDeck, UUID> {}
