package com.docupath.roadmap;

import com.docupath.auth.UserPrincipal;
import com.docupath.converter.ConverterController;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/roadmaps")
@RequiredArgsConstructor
public class RoadmapController {

    private final RoadmapService roadmapService;

    @PostMapping("/generate")
    public ResponseEntity<RoadmapDetailResponse> generate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateRoadmapRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roadmapService.generate(principal.id(), request));
    }

    @GetMapping
    public ResponseEntity<List<RoadmapSummaryResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(roadmapService.listByUser(principal.id()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoadmapDetailResponse> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(roadmapService.getById(id, principal.id()));
    }

    @PatchMapping("/modules/{moduleId}/toggle")
    public ResponseEntity<ModuleToggleResponse> toggleModule(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID moduleId
    ) {
        return ResponseEntity.ok(roadmapService.toggleModule(moduleId, principal.id()));
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> export(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam(defaultValue = "pdf") String format
    ) {
        return ConverterController.buildFileResponse(
                roadmapService.exportRoadmap(id, principal.id(), format)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        roadmapService.delete(id, principal.id());
        return ResponseEntity.noContent().build();
    }
}
