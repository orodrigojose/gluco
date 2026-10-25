package dev.rodrigojse.api.application.user.usecase;

import dev.rodrigojse.api.application.user.port.output.UserRepository;
import dev.rodrigojse.api.interfaces.http.user.dto.UserDTO;
import dev.rodrigojse.api.domain.user.User;
import dev.rodrigojse.api.domain.exception.UserNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GetByIdUserUseCase {
    private final UserRepository repository;

    public UserDTO execute(UUID id) {
        User user = repository.findById(id).orElseThrow(() -> new UserNotFoundException("User not found"));
        return new UserDTO(user.id(), user.email(), user.username(), user.roles(), user.createdAt(), user.updatedAt());
    }
}
