package com.docupath.roadmap;

import com.docupath.ai.AiJsonParser;
import com.docupath.ai.AiPromptTemplates;
import com.docupath.ai.LlmClient;
import com.docupath.auth.User;
import com.docupath.auth.UserRepository;
import com.docupath.common.ApiException;
import com.docupath.converter.ConverterService;
import com.docupath.converter.ExportSection;
import com.docupath.document.Document;
import com.docupath.document.DocumentService;
import com.docupath.document.DocumentStatus;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RoadmapService {

    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};

    private final RoadmapRepository roadmapRepository;
    private final RoadmapModuleRepository moduleRepository;
    private final DocumentService documentService;
    private final UserRepository userRepository;
    private final LlmClient llmClient;
    private final AiPromptTemplates promptTemplates;
    private final AiJsonParser aiJsonParser;
    private final ConverterService converterService;
    private final ObjectMapper objectMapper;

    record GeneratedRoadmapPayload(
            String title,
            String summary,
            Double totalEstimatedHours,
            List<GeneratedModulePayload> modules
    ) {
    }

    record GeneratedModulePayload(
            Integer orderIndex,
            String title,
            String description,
            List<String> keyTopics,
            Double estimatedHours
    ) {
    }

    @Transactional
    public RoadmapDetailResponse generate(UUID userId, GenerateRoadmapRequest request) {
        Document document = documentService.getOwnedDocument(request.documentId(), userId);
        if (document.getStatus() != DocumentStatus.EXTRACTED
                || document.getExtractedText() == null
                || document.getExtractedText().isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Tài liệu chưa trích xuất được nội dung văn bản để sinh lộ trình học"
            );
        }

        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));

        String rawJson = llmClient.completeJson(
                promptTemplates.roadmapSystemPrompt(),
                promptTemplates.roadmapUserPrompt(
                        document.getOriginalName(),
                        request.normalizedTargetLevel(),
                        document.getExtractedText()
                )
        );
        GeneratedRoadmapPayload payload = aiJsonParser.parse(rawJson, GeneratedRoadmapPayload.class);
        if (payload.modules() == null || payload.modules().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "AI không tạo được danh sách chương học hợp lệ");
        }

        String title = (payload.title() == null || payload.title().isBlank())
                ? "Lộ trình học: " + document.getOriginalName()
                : truncate(payload.title().trim(), 255);

        Roadmap roadmap = Roadmap.builder()
                .user(owner)
                .document(document)
                .title(title)
                .summary(payload.summary() == null ? "" : payload.summary().trim())
                .totalEstimatedHours(0.0)
                .build();

        double sumHours = 0.0;
        int idx = 1;
        for (GeneratedModulePayload item : payload.modules()) {
            double hours = (item.estimatedHours() != null && item.estimatedHours() > 0)
                    ? roundOneDecimal(item.estimatedHours())
                    : 1.5;
            sumHours += hours;

            List<String> topics = item.keyTopics() == null
                    ? List.of()
                    : item.keyTopics().stream()
                            .filter(t -> t != null && !t.isBlank())
                            .map(String::trim)
                            .toList();

            RoadmapModule module = RoadmapModule.builder()
                    .orderIndex(idx++)
                    .title(truncate(
                            (item.title() == null || item.title().isBlank()) ? "Chương " + (idx - 1) : item.title().trim(),
                            255
                    ))
                    .description(item.description() == null ? "" : item.description().trim())
                    .keyTopics(writeTopicsJson(topics))
                    .estimatedHours(hours)
                    .completed(false)
                    .build();
            roadmap.addModule(module);
        }

        double totalHours = (payload.totalEstimatedHours() != null && payload.totalEstimatedHours() > 0)
                ? roundOneDecimal(payload.totalEstimatedHours())
                : roundOneDecimal(sumHours);
        roadmap.setTotalEstimatedHours(totalHours);

        Roadmap saved = roadmapRepository.save(roadmap);
        return toDetailResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<RoadmapSummaryResponse> listByUser(UUID userId) {
        return roadmapRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public RoadmapDetailResponse getById(UUID roadmapId, UUID userId) {
        Roadmap roadmap = roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy lộ trình học"));
        return toDetailResponse(roadmap);
    }

    @Transactional(readOnly = true)
    public RoadmapModule getOwnedModule(UUID moduleId, UUID userId) {
        return moduleRepository.findByIdAndRoadmapUserId(moduleId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy chương học"));
    }

    @Transactional
    public void delete(UUID roadmapId, UUID userId) {
        Roadmap roadmap = roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy lộ trình học"));
        roadmapRepository.delete(roadmap);
    }

    @Transactional
    public ModuleToggleResponse toggleModule(UUID moduleId, UUID userId) {
        RoadmapModule module = getOwnedModule(moduleId, userId);
        module.setCompleted(!module.isCompleted());
        moduleRepository.save(module);

        Roadmap roadmap = module.getRoadmap();
        int total = roadmap.getModules().size();
        int completed = (int) roadmap.getModules().stream().filter(RoadmapModule::isCompleted).count();
        int percent = computeProgressPercent(completed, total);

        return new ModuleToggleResponse(
                roadmap.getId(),
                toModuleResponse(module),
                total,
                completed,
                percent
        );
    }

    @Transactional(readOnly = true)
    public ConverterService.ConvertedFile exportRoadmap(UUID roadmapId, UUID userId, String format) {
        RoadmapDetailResponse roadmap = getById(roadmapId, userId);
        String subtitle = String.format(
                "Tài liệu: %s | Tổng thời lượng: %.1f giờ | Tiến độ: %d%% (%d/%d chương)",
                roadmap.documentName(),
                roadmap.totalEstimatedHours(),
                roadmap.progressPercent(),
                roadmap.completedModules(),
                roadmap.totalModules()
        );

        List<ExportSection> sections = new ArrayList<>();
        if (roadmap.summary() != null && !roadmap.summary().isBlank()) {
            sections.add(new ExportSection("Tổng quan lộ trình", List.of(roadmap.summary())));
        }
        for (RoadmapModuleResponse mod : roadmap.modules()) {
            List<String> lines = new ArrayList<>();
            lines.add("Trạng thái: " + (mod.completed() ? "Đã hoàn thành" : "Chưa hoàn thành")
                    + " | Thời lượng dự kiến: " + mod.estimatedHours() + " giờ");
            if (mod.description() != null && !mod.description().isBlank()) {
                lines.add(mod.description());
            }
            if (!mod.keyTopics().isEmpty()) {
                lines.add("Chủ đề trọng tâm: " + String.join(", ", mod.keyTopics()));
            }
            sections.add(new ExportSection("Chương " + mod.orderIndex() + ": " + mod.title(), lines));
        }

        return converterService.exportDocument(roadmap.title(), format, roadmap.title(), subtitle, sections);
    }

    private RoadmapSummaryResponse toSummaryResponse(Roadmap roadmap) {
        int total = roadmap.getModules().size();
        int completed = (int) roadmap.getModules().stream().filter(RoadmapModule::isCompleted).count();
        return new RoadmapSummaryResponse(
                roadmap.getId(),
                roadmap.getDocument().getId(),
                roadmap.getDocument().getOriginalName(),
                roadmap.getTitle(),
                roadmap.getSummary(),
                roadmap.getTotalEstimatedHours(),
                total,
                completed,
                computeProgressPercent(completed, total),
                roadmap.getCreatedAt()
        );
    }

    private RoadmapDetailResponse toDetailResponse(Roadmap roadmap) {
        int total = roadmap.getModules().size();
        int completed = (int) roadmap.getModules().stream().filter(RoadmapModule::isCompleted).count();
        List<RoadmapModuleResponse> moduleResponses = roadmap.getModules().stream()
                .map(this::toModuleResponse)
                .toList();
        return new RoadmapDetailResponse(
                roadmap.getId(),
                roadmap.getDocument().getId(),
                roadmap.getDocument().getOriginalName(),
                roadmap.getTitle(),
                roadmap.getSummary(),
                roadmap.getTotalEstimatedHours(),
                total,
                completed,
                computeProgressPercent(completed, total),
                roadmap.getCreatedAt(),
                moduleResponses
        );
    }

    private RoadmapModuleResponse toModuleResponse(RoadmapModule module) {
        return new RoadmapModuleResponse(
                module.getId(),
                module.getOrderIndex(),
                module.getTitle(),
                module.getDescription(),
                getModuleTopics(module),
                module.getEstimatedHours(),
                module.isCompleted()
        );
    }

    static int computeProgressPercent(int completed, int total) {
        if (total <= 0) {
            return 0;
        }
        return (int) Math.round((completed * 100.0) / total);
    }

    private String writeTopicsJson(List<String> topics) {
        try {
            return objectMapper.writeValueAsString(topics);
        } catch (JsonProcessingException ex) {
            return "[]";
        }
    }

    public List<String> getModuleTopics(RoadmapModule module) {
        String raw = module.getKeyTopics();
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        try {
            List<String> topics = objectMapper.readValue(raw, STRING_LIST_TYPE);
            return topics == null ? List.of() : topics.stream().filter(Objects::nonNull).toList();
        } catch (JsonProcessingException ex) {
            return List.of();
        }
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private String truncate(String s, int maxLen) {
        return s.length() <= maxLen ? s : s.substring(0, maxLen);
    }
}
