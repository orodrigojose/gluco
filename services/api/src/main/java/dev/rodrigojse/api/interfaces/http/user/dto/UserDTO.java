package dev.rodrigojse.api.interfaces.http.user.dto;

import dev.rodrigojse.api.domain.user.Role;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

public record UserDTO(
        UUID id,
        String email,
        String username,
        Set<Role> roles,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
