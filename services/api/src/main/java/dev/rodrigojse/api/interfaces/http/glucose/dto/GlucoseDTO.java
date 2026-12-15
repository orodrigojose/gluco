package dev.rodrigojse.api.interfaces.http.glucose.dto;

import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.domain.glucose.MealPeriod;
import dev.rodrigojse.api.domain.glucose.Source;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class GlucoseDTO {
    public interface Create {}

    private UUID id;
    @Min(value = 20, message = "The blood glucose level must not be lower than 20; if it is, go to the hospital immediately.")
    @Max(value = 600, message = "The blood glucose level cannot exceed 600; if it does, go to the hospital immediately")
    private Integer value;
    @NotNull(message = "Please fill source name field", groups = Create.class)
    private Source source;
    private String message;
    private String note;
    private String recommendation;
    @NotNull(message = "The meal period is mandatory.")
    private MealPeriod mealPeriod;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Min(20)
    @Max(600)
    private Integer beforeMeal;

    @Min(20)
    @Max(600)
    private Integer afterMeal;

    @DecimalMin("0")
    @Digits(integer = 9, fraction = 3)
    private BigDecimal insulinUnits;

    public boolean hasMealDetails() {
        return beforeMeal != null || afterMeal != null || insulinUnits != null;
    }

    @AssertTrue(message = "Provide a glucose reading or the insulin units applied.")
    public boolean isMeasurementPresent() {
        return value != null || hasMealDetails();
    }

    public static GlucoseDTO from(Glucose glucose) {
        return new GlucoseDTO(glucose.id(), glucose.value(), glucose.source(), glucose.message(),
                glucose.note(), glucose.recommendation(), glucose.mealPeriod(), glucose.createdAt(),
                glucose.updatedAt(), glucose.beforeMeal(), glucose.afterMeal(), glucose.insulinUnits());
    }
}
