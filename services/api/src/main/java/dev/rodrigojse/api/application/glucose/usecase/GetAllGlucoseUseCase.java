package dev.rodrigojse.api.application.glucose.usecase;

import dev.rodrigojse.api.application.glucose.port.output.GlucoseRepository;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GetAllGlucoseUseCase {
    private final GlucoseRepository repository;

    public List<GlucoseDTO> execute() {
        return repository.findAll().stream()
                .map(GlucoseDTO::from)
                .toList();
    }
}
