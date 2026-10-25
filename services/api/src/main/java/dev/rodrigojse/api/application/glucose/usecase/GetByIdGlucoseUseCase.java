package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import dev.rodrigojse.api.domain.exception.GlucoseNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GetByIdGlucoseUseCase {
    private final GlucoseRepository repository;

    public GlucoseDTO execute(UUID id) {
        Glucose glucose = repository.findById(id)
                .orElseThrow(() -> new GlucoseNotFoundException("Glucose not found"));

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
