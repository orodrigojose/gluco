package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.rodrigojse.api.domain.exception.MealMeasurementConflictException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
@RequiredArgsConstructor
public class CreateGlucoseUseCase {
    private final GlucoseRepository repository;

    @Transactional
    public GlucoseDTO execute(GlucoseDTO dto) throws Exception {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        repository.lockMealForDay(dto.getMealPeriod(), startOfDay);
        if (dto.hasMealDetails()) {
            var existing = repository.findMealForUpdate(dto.getMealPeriod(), startOfDay, endOfDay);
            if (existing.isPresent()) return GlucoseDTO.from(addMealDetails(existing.get(), dto));
        } else if (repository.existsByMealPeriodAndCreatedAtBetween(dto.getMealPeriod(), startOfDay, endOfDay)) {
            throw new Exception("Glycemic data already exists for today");
        }

        return GlucoseDTO.from(repository.save(new Glucose(
                null,
                dto.getValue(),
                dto.getSource(),
                dto.getMessage(),
                dto.getNote(),
                dto.getRecommendation(),
                dto.getMealPeriod(),
                null,
                null,
                dto.getBeforeMeal(),
                dto.getAfterMeal(),
                dto.getInsulinUnits()
        )));
    }

    private Glucose addMealDetails(Glucose existing, GlucoseDTO dto) {
        var updated = new Glucose(
                existing.id(),
                fill(existing.value(), dto.getValue()),
                existing.source(),
                existing.message() != null ? existing.message() : dto.getMessage(),
                existing.note() != null ? existing.note() : dto.getNote(),
                existing.recommendation() != null ? existing.recommendation() : dto.getRecommendation(),
                existing.mealPeriod(),
                existing.createdAt(),
                existing.updatedAt(),
                fill(existing.beforeMeal(), dto.getBeforeMeal()),
                fill(existing.afterMeal(), dto.getAfterMeal()),
                fill(existing.insulinUnits(), dto.getInsulinUnits())
        );
        return updated.equals(existing) ? existing : repository.save(updated);
    }

    private static <T extends Number & Comparable<T>> T fill(T existing, T incoming) {
        if (existing == null) return incoming;
        if (incoming != null && existing.compareTo(incoming) != 0) {
            throw new MealMeasurementConflictException();
        }
        return existing;
    }
}
