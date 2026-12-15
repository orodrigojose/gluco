package dev.rodrigojse.api.domain.exception;

public class MealMeasurementConflictException extends RuntimeException {
    public MealMeasurementConflictException() {
        super("Já existe um valor diferente em um dos campos desta refeição.");
    }
}
