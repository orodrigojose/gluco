package dev.rodrigojse.api.infrastructure.persistence.glucose;

import dev.rodrigojse.api.domain.glucose.MealPeriod;
import dev.rodrigojse.api.domain.glucose.Source;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "glico")
@EntityListeners(AuditingEntityListener.class)
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class GlucoseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private Integer value;

    private Integer beforeMeal;
    private Integer afterMeal;

    @Column(precision = 12, scale = 3)
    private BigDecimal insulinUnits;

    @Enumerated(EnumType.STRING)
    private Source source;
    private String message;
    private String note;
    private String recommendation;

    @Enumerated(EnumType.STRING)
    @Column(name = "meal_period", nullable = false)
    private MealPeriod mealPeriod;

    @CreatedDate
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

}
