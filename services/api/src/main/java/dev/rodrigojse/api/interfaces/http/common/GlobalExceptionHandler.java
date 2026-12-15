package dev.rodrigojse.api.interfaces.http.common;

import dev.rodrigojse.api.domain.exception.GlucoseNotFoundException;
import dev.rodrigojse.api.domain.exception.MealMeasurementConflictException;
import dev.rodrigojse.api.domain.exception.UserNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MealMeasurementConflictException.class)
    public ResponseEntity<ErrorResponse> handleMealMeasurementConflict(MealMeasurementConflictException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResponse(
                Map.of(), ex.getMessage(), HttpStatus.CONFLICT.value(), LocalDateTime.now()
        ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneral(Exception ex) {
        Map<String, String> errors = Map.of("error", ex.getMessage());
        ErrorResponse error = new ErrorResponse(
                errors,
                ex.getClass().getSimpleName(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                LocalDateTime.now()
        );

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationError(MethodArgumentNotValidException ex) {
        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        FieldError::getDefaultMessage,
                        (msg1, msg2) -> msg1
                ));

        ErrorResponse error = new ErrorResponse(
                errors,
                "Please fill all the required fields",
                HttpStatus.BAD_REQUEST.value(),
                LocalDateTime.now()
        );

        return ResponseEntity.badRequest().body(error);
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleUserNotFound(UserNotFoundException ex) {
        Map<String, String> errors = Map.of("error", ex.getMessage());
        ErrorResponse error = new ErrorResponse(
                errors,
                ex.getClass().getSimpleName(),
                HttpStatus.NOT_FOUND.value(),
                LocalDateTime.now()
        );

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(GlucoseNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleGlucoseNotFound(GlucoseNotFoundException ex) {
        Map<String, String> errors = Map.of("error", ex.getMessage());
        ErrorResponse error = new ErrorResponse(
                errors,
                ex.getClass().getSimpleName(),
                HttpStatus.NOT_FOUND.value(),
                LocalDateTime.now()
        );

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
}
