package dev.rodrigojse.api.interfaces.http.auth.dto;

import java.util.UUID;

public record RegisterResponseDTO(
        UUID id,
        String email,
        String username
) {}
