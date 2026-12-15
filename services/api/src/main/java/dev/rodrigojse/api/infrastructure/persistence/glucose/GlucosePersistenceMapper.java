package dev.rodrigojse.api.infrastructure.persistence.glucose;

import dev.rodrigojse.api.domain.glucose.Glucose;
import org.springframework.stereotype.Component;

@Component
public class GlucosePersistenceMapper {
    public GlucoseEntity toEntity(Glucose glucose) {
        GlucoseEntity entity = new GlucoseEntity();

        entity.setId(glucose.id());
        entity.setSource(glucose.source());
        entity.setValue(glucose.value());
        entity.setBeforeMeal(glucose.beforeMeal());
        entity.setAfterMeal(glucose.afterMeal());
        entity.setInsulinUnits(glucose.insulinUnits());
        entity.setMessage(glucose.message());
        entity.setNote(glucose.note());
        entity.setRecommendation(glucose.recommendation());
        entity.setMealPeriod(glucose.mealPeriod());
        entity.setCreatedAt(glucose.createdAt());
        entity.setUpdatedAt(glucose.updatedAt());

        return entity;
    }

    public Glucose toDomain(GlucoseEntity entity) {
        return new Glucose(
                entity.getId(),
                entity.getValue(),
                entity.getSource(),
                entity.getMessage(),
                entity.getNote(),
                entity.getRecommendation(),
                entity.getMealPeriod(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getBeforeMeal(),
                entity.getAfterMeal(),
                entity.getInsulinUnits()
        );
    }
}
