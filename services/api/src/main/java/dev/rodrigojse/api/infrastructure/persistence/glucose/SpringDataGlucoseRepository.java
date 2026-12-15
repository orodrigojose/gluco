package dev.rodrigojse.api.infrastructure.persistence.glucose;

import dev.rodrigojse.api.domain.glucose.MealPeriod;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

public interface SpringDataGlucoseRepository
    extends JpaRepository<GlucoseEntity, UUID> {
    boolean existsByMealPeriodAndCreatedAtBetween(
            MealPeriod mealPeriod,
            LocalDateTime start,
            LocalDateTime end
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<GlucoseEntity> findGlucoseById(UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<GlucoseEntity> findFirstByMealPeriodAndCreatedAtBetweenOrderByCreatedAtDesc(
            MealPeriod mealPeriod, LocalDateTime start, LocalDateTime end
    );
}
