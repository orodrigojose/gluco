package dev.rodrigojse.api.interfaces.http.common;

import java.time.LocalDateTime;
import java.util.Map;

public record ErrorResponse(
        Map<String, String> errors,
        String message,
        int status,
        LocalDateTime timestamp
) {
}
