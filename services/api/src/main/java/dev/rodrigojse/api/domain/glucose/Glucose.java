package dev.rodrigojse.api.domain.glucose;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record Glucose(
        UUID id,
        Integer value,
        Source source,
        String message,
        String note,
        String recommendation,
        MealPeriod mealPeriod,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Integer beforeMeal,
        Integer afterMeal,
        BigDecimal insulinUnits
) {
    public Glucose(UUID id, Integer value, Source source, String message, String note,
                   String recommendation, MealPeriod mealPeriod, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this(id, value, source, message, note, recommendation, mealPeriod, createdAt, updatedAt, null, null, null);
    }
}
