package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import dev.rodrigojse.api.domain.exception.GlucoseNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UpdateGlucoseUseCase {
    private final GlucoseRepository repository;

    @Transactional
    public GlucoseDTO execute(UUID id, GlucoseDTO dto) {
        Glucose existing = repository.findByIdForUpdate(id)
                .orElseThrow(() -> new GlucoseNotFoundException("Glucose not found"));

        Glucose glucose = repository.save(new Glucose(
                existing.id(),
                dto.getValue() != null ? dto.getValue() : existing.value(),
                existing.source(),
                existing.message(),
                existing.note(),
                existing.recommendation(),
                dto.getMealPeriod(),
                existing.createdAt(),
                existing.updatedAt(),
                dto.getBeforeMeal() != null ? dto.getBeforeMeal() : existing.beforeMeal(),
                dto.getAfterMeal() != null ? dto.getAfterMeal() : existing.afterMeal(),
                dto.getInsulinUnits() != null ? dto.getInsulinUnits() : existing.insulinUnits()
        ));

        return GlucoseDTO.from(glucose);
    }
}
