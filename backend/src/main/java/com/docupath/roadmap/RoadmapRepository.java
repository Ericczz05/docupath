package com.docupath.roadmap;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapRepository extends JpaRepository<Roadmap, UUID> {

    @EntityGraph(attributePaths = {"document", "modules"})
    List<Roadmap> findByUserIdOrderByCreatedAtDesc(UUID userId);

    @EntityGraph(attributePaths = {"document", "modules"})
    Optional<Roadmap> findByIdAndUserId(UUID id, UUID userId);
}
