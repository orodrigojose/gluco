package dev.rodrigojse.api.interfaces.http.glucose.dto;

import dev.rodrigojse.api.domain.glucose.MealPeriod;
import dev.rodrigojse.api.domain.glucose.Source;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public record GlucoseResponseDTO(
        UUID id, Integer value, Source source, LocalDateTime createdAt, MealPeriod mealPeriod,
        List<Reading> readings, BigDecimal insulinUnits, String message, String note,
        String recommendation, LocalDateTime updatedAt
) {
    public record Reading(String mealPeriod, int value) {}

    public GlucoseResponseDTO(UUID id, Integer value, Source source, LocalDateTime createdAt) {
        this(id, value, source, createdAt, null, readingsFor(null, value, null, null),
                null, null, null, null, null);
    }

    public static GlucoseResponseDTO from(GlucoseDTO dto) {
        return new GlucoseResponseDTO(dto.getId(), dto.getValue(), dto.getSource(), dto.getCreatedAt(),
                dto.getMealPeriod(),
                readingsFor(dto.getMealPeriod(), dto.getValue(), dto.getBeforeMeal(), dto.getAfterMeal()),
                dto.getInsulinUnits(),
                dto.getMessage(), dto.getNote(), dto.getRecommendation(), dto.getUpdatedAt());
    }

    private static List<Reading> readingsFor(MealPeriod mealPeriod, Integer value, Integer beforeMeal, Integer afterMeal) {
        var readings = new ArrayList<Reading>(3);
        if (value != null) {
            readings.add(new Reading(mealPeriod == null ? null : mealPeriod.name(), value));
        }
        if (mealPeriod != null && beforeMeal != null) {
            readings.add(new Reading(mealPeriod.name() + "_BEFORE", beforeMeal));
        }
        if (mealPeriod != null && afterMeal != null) {
            readings.add(new Reading(mealPeriod.name() + "_AFTER", afterMeal));
        }
        return List.copyOf(readings);
    }
}
