package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DeleteByIdGlucoseUseCase {
    private final GlucoseRepository repository;

    public void execute(UUID id) {
        repository.deleteById(id);
    }
}
