package dev.rodrigojse.api.infrastructure.persistence.glucose;

import dev.rodrigojse.api.domain.glucose.MealPeriod;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.UUID;

public interface SpringDataGlucoseRepository
    extends JpaRepository<GlucoseEntity, UUID> {
    boolean existsByMealPeriodAndCreatedAtBetween(
            MealPeriod mealPeriod,
            LocalDateTime start,
            LocalDateTime end
    );
}
