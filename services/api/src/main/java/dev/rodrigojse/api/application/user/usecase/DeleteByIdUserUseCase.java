package dev.rodrigojse.api.application.user.usecase;

import dev.rodrigojse.api.application.user.port.output.UserRepository;
import dev.rodrigojse.api.interfaces.http.user.dto.UserDTO;
import dev.rodrigojse.api.domain.exception.UserNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DeleteByIdUserUseCase {
    private final UserRepository repository;
    private final GetByIdUserUseCase getByIdUserUseCase;

    public UserDTO execute(UUID id) {
        UserDTO user = getByIdUserUseCase.execute(id);

        if (user != null) {
            repository.deleteById(id);
            return user;
        }

        throw new UserNotFoundException("User not found");
    }
}
