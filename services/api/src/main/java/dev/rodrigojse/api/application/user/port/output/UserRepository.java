package dev.rodrigojse.api.application.user.port.output;

import dev.rodrigojse.api.domain.user.User;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {
    Optional<User> findById(UUID id);

    List<User> findAll();

    Optional<User> findByEmail(String email);

    boolean existsByUsername(String username);

    User save(User user);

    void deleteById(UUID id);
}
