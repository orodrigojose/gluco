package dev.rodrigojse.api.domain.user;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

public record User(
        UUID id,
        String email,
        String username,
        String password,
        Set<Role> roles,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
