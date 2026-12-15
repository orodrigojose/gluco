package dev.rodrigojse.api.application.glucose.port.output;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.domain.glucose.MealPeriod;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GlucoseRepository {
    Optional<Glucose> findById(UUID id);

    Optional<Glucose> findByIdForUpdate(UUID id);

    List<Glucose> findAll();

    Glucose save(Glucose glucose);

    boolean existsByMealPeriodAndCreatedAtBetween(MealPeriod mealPeriod, LocalDateTime start, LocalDateTime end);

    void lockMealForDay(MealPeriod mealPeriod, LocalDateTime start);

    Optional<Glucose> findMealForUpdate(MealPeriod mealPeriod, LocalDateTime start, LocalDateTime end);

    void deleteById(UUID id);
}
