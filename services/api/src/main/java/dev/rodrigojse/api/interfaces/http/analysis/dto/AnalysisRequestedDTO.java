package dev.rodrigojse.api.interfaces.http.analysis.dto;

import dev.rodrigojse.api.domain.glucose.Source;

public record AnalysisRequestedDTO(Integer messageId, Source source, String message) {}
