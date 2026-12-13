package com.docupath.roadmap;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RoadmapModuleRepository extends JpaRepository<RoadmapModule, UUID> {

    @EntityGraph(attributePaths = {"roadmap", "roadmap.modules", "roadmap.document"})
    Optional<RoadmapModule> findByIdAndRoadmapUserId(UUID id, UUID userId);
}
