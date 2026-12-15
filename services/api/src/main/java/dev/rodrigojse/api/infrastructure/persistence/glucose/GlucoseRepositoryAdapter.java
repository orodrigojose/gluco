package dev.rodrigojse.api.infrastructure.persistence.glucose;

import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.domain.glucose.Glucose;
import dev.rodrigojse.api.domain.glucose.MealPeriod;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class GlucoseRepositoryAdapter implements GlucoseRepository {
    private final SpringDataGlucoseRepository repository;
    private final GlucosePersistenceMapper mapper;
    private final JdbcTemplate jdbc;

    @Override
    public Optional<Glucose> findById(UUID id) {
        return repository.findById(id)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Glucose> findByIdForUpdate(UUID id) {
        return repository.findGlucoseById(id).map(mapper::toDomain);
    }

    @Override
    public List<Glucose> findAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Override
    public Glucose save(Glucose glucose) {
        return mapper.toDomain(repository.save(mapper.toEntity(glucose)));
    }

    @Override
    public boolean existsByMealPeriodAndCreatedAtBetween(MealPeriod mealPeriod, LocalDateTime start, LocalDateTime end) {
        return repository.existsByMealPeriodAndCreatedAtBetween(mealPeriod, start, end);
    }

    @Override
    public void lockMealForDay(MealPeriod mealPeriod, LocalDateTime start) {
        // Lock the meal even when there is no row yet.
        jdbc.query("SELECT pg_advisory_xact_lock(hashtext(?), ?)", rs -> {
            rs.next();
            return null;
        }, "glico:" + mealPeriod.name(), Math.toIntExact(start.toLocalDate().toEpochDay()));
    }

    @Override
    public Optional<Glucose> findMealForUpdate(MealPeriod mealPeriod, LocalDateTime start, LocalDateTime end) {
        return repository.findFirstByMealPeriodAndCreatedAtBetweenOrderByCreatedAtDesc(mealPeriod, start, end)
                .map(mapper::toDomain);
    }

    @Override
    public void deleteById(UUID id) {
        repository.deleteById(id);
    }
}
