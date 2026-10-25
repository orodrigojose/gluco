package dev.rodrigojse.api.application.user.usecase;

import dev.rodrigojse.api.application.user.port.output.UserRepository;
import dev.rodrigojse.api.interfaces.http.user.dto.UserDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GetAllUserUseCase {
    private final UserRepository repository;

    public List<UserDTO> execute() {
        return repository.findAll().stream()
                .map(user -> new UserDTO(user.id(), user.email(), user.username(), user.roles(), user.createdAt(), user.updatedAt()))
                .toList();
    }
}
