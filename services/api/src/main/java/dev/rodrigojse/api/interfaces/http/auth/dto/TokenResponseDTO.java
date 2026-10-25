package dev.rodrigojse.api.interfaces.http.auth.dto;

public record TokenResponseDTO(String token, Long expirationTime) {
}
