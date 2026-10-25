package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
@RequiredArgsConstructor
public class CreateGlucoseUseCase {
    private final GlucoseRepository repository;

    public GlucoseDTO execute(GlucoseDTO dto) throws Exception {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        boolean alreadyExists = repository.existsByMealPeriodAndCreatedAtBetween(
                dto.getMealPeriod(),
                startOfDay,
                endOfDay
        );

        if (alreadyExists) throw new Exception("Glycemic data already exists for today");

        Glucose glucose = repository.save(new Glucose(
                null,
                dto.getValue(),
                dto.getSource(),
                dto.getMessage(),
                dto.getNote(),
                dto.getRecommendation(),
                dto.getMealPeriod(),
                null,
                null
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
