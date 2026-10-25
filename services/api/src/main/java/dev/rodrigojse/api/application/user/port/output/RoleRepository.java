package dev.rodrigojse.api.application.user.port.output;

import dev.rodrigojse.api.domain.user.Role;

import java.util.Optional;

public interface RoleRepository {
    Optional<Role> findByName(String name);

    Role save(Role role);
}
