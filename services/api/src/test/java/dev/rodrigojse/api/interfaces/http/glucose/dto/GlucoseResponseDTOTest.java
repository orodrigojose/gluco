package dev.rodrigojse.api.interfaces.http.glucose.dto;

import dev.rodrigojse.api.domain.glucose.MealPeriod;
import dev.rodrigojse.api.domain.glucose.Source;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class GlucoseResponseDTOTest {
    @Test
    void convertsGlucoseDtoToResponse() {
        UUID id = UUID.randomUUID();
        LocalDateTime createdAt = LocalDateTime.of(2026, 1, 2, 3, 4);
        GlucoseDTO dto = new GlucoseDTO();
        dto.setId(id);
        dto.setValue(120);
        dto.setSource(Source.WEB);
        dto.setCreatedAt(createdAt);

        assertEquals(new GlucoseResponseDTO(id, 120, Source.WEB, createdAt), GlucoseResponseDTO.from(dto));
    }

    @Test
    void exposesBeforeAndAfterAsSeparateReadingsAndKeepsInsulinOnTheMeal() {
        var dto = new GlucoseDTO();
        dto.setMealPeriod(MealPeriod.DINNER);
        dto.setBeforeMeal(103);
        dto.setAfterMeal(156);
        dto.setInsulinUnits(new BigDecimal("2.5"));

        var json = JsonMapper.builder().build().valueToTree(GlucoseResponseDTO.from(dto));

        assertEquals("DINNER", json.path("mealPeriod").stringValue());
        assertFalse(json.has("beforeMeal"));
        assertFalse(json.has("afterMeal"));
        assertEquals(2.5, json.path("insulinUnits").doubleValue());
        assertEquals(2, json.path("readings").size());
        assertEquals("DINNER_BEFORE", json.path("readings").get(0).path("mealPeriod").stringValue());
        assertEquals(103, json.path("readings").get(0).path("value").intValue());
        assertEquals("DINNER_AFTER", json.path("readings").get(1).path("mealPeriod").stringValue());
        assertEquals(156, json.path("readings").get(1).path("value").intValue());
    }

    @Test
    void insulinOnlyDoesNotCreateAGlucoseReading() {
        var dto = new GlucoseDTO();
        dto.setMealPeriod(MealPeriod.SNACK);
        dto.setInsulinUnits(BigDecimal.ZERO);

        assertEquals(0, GlucoseResponseDTO.from(dto).readings().size());
    }
}
