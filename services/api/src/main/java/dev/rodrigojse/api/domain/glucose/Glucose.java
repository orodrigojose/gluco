package dev.rodrigojse.api.domain.glucose;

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
        LocalDateTime updatedAt
) {
}
