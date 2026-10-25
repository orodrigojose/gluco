package dev.rodrigojse.api.domain.exception;

public class GlucoseNotFoundException extends RuntimeException {
    public GlucoseNotFoundException() {
        super();
    }

    public GlucoseNotFoundException(String message) {
        super(message);
    }
}
