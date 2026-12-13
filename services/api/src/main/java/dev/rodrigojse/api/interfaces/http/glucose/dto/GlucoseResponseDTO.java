package dev.rodrigojse.api.interfaces.http.glucose.dto;

import dev.rodrigojse.api.domain.glucose.Source;

import java.time.LocalDateTime;
import java.util.UUID;

public record GlucoseResponseDTO(UUID id, Integer value, Source source, LocalDateTime createdAt) {
    public static GlucoseResponseDTO from(GlucoseDTO dto) {
        return new GlucoseResponseDTO(dto.getId(), dto.getValue(), dto.getSource(), dto.getCreatedAt());
    }
}
