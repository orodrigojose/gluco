package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.domain.exception.MealMeasurementConflictException;
import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.domain.glucose.MealPeriod;
import dev.rodrigojse.api.domain.glucose.Source;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MealMeasurementsTest {
    @Mock
    private GlucoseRepository repository;

    private final Glucose existing = new Glucose(UUID.randomUUID(), null, Source.WEB, null, null, null,
            MealPeriod.LUNCH, LocalDateTime.now(), null, 110, null, new BigDecimal("2.500"));

    private GlucoseDTO request;

    @BeforeEach
    void setUp() {
        when(repository.findMealForUpdate(eq(MealPeriod.LUNCH), any(), any())).thenReturn(Optional.of(existing));
        request = new GlucoseDTO();
        request.setMealPeriod(MealPeriod.LUNCH);
        request.setSource(Source.WEB);
    }

    @Test
    void addsTheAfterMealReadingToTheSameRecord() throws Exception {
        request.setAfterMeal(142);
        when(repository.save(any(Glucose.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = new CreateGlucoseUseCase(repository).execute(request);

        assertEquals(existing.id(), response.getId());
        assertEquals(110, response.getBeforeMeal());
        assertEquals(142, response.getAfterMeal());
        assertEquals(existing.insulinUnits(), response.getInsulinUnits());
    }

    @Test
    void acceptsRetriesWithAnEquivalentDecimalWithoutWritingAgain() throws Exception {
        request.setInsulinUnits(new BigDecimal("2.5"));

        var response = new CreateGlucoseUseCase(repository).execute(request);

        assertEquals(existing.id(), response.getId());
        verify(repository, never()).save(any());
    }

    @Test
    void refusesToOverwriteAnExistingMeasurementOnCreate() {
        request.setBeforeMeal(120);
        request.setAfterMeal(142);

        assertThrows(MealMeasurementConflictException.class, () -> new CreateGlucoseUseCase(repository).execute(request));
        verify(repository, never()).save(any());
    }
}
