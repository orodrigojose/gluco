package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import dev.rodrigojse.api.domain.exception.GlucoseNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UpdateGlucoseUseCase {
    private final GlucoseRepository repository;

    public GlucoseDTO execute(UUID id, GlucoseDTO dto) {
        Glucose existing = repository.findById(id)
                .orElseThrow(() -> new GlucoseNotFoundException("Glucose not found"));

        Glucose glucose = repository.save(new Glucose(
                existing.id(),
                dto.getValue(),
                existing.source(),
                existing.message(),
                existing.note(),
                existing.recommendation(),
                dto.getMealPeriod(),
                existing.createdAt(),
                existing.updatedAt()
        ));

        return new GlucoseDTO(
                glucose.id(),
                glucose.value(),
                glucose.source(),
                glucose.message(),
                glucose.note(),
                glucose.recommendation(),
                glucose.mealPeriod(),
                glucose.createdAt(),
                glucose.updatedAt()
        );
    }
}
