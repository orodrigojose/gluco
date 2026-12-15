package dev.rodrigojse.api.interfaces.http.glucose;

import java.util.List;
import java.util.UUID;

import dev.rodrigojse.api.application.glucose.usecase.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseDTO;
import dev.rodrigojse.api.interfaces.http.glucose.dto.GlucoseResponseDTO;
import dev.rodrigojse.api.interfaces.http.common.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.groups.Default;

@RestController
@RequestMapping("/v1/glico/")
@Validated
@RequiredArgsConstructor
public class GlucoseController {
    private final GetByIdGlucoseUseCase getByIdGlucoseUseCase;
    private final GetAllGlucoseUseCase getAllGlucoseUseCase;
    private final CreateGlucoseUseCase createGlucoseUseCase;
    private final UpdateGlucoseUseCase updateGlucoseUseCase;
    private final DeleteByIdGlucoseUseCase deleteByIdGlucoseUseCase;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GlucoseResponseDTO>> get(@PathVariable UUID id) {
        GlucoseResponseDTO data = GlucoseResponseDTO.from(getByIdGlucoseUseCase.execute(id));
        return ResponseEntity.ok(ApiResponse.success(
                data,
                "Glucose record retrieved successfully"
        ));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GlucoseResponseDTO>>> getAll() throws Exception {
        var response = getAllGlucoseUseCase.execute().stream().map(GlucoseResponseDTO::from).toList();
        return ResponseEntity.ok(ApiResponse.success(response, "Glucose record retrieved successfully"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ApiResponse<GlucoseResponseDTO>> create(
            @RequestBody @Validated({Default.class, GlucoseDTO.Create.class}) GlucoseDTO dto
    ) throws Exception {
        var response = GlucoseResponseDTO.from(createGlucoseUseCase.execute(dto));
        return ResponseEntity.ok(ApiResponse.success(response, "Glucose record created successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GlucoseResponseDTO>> update(@PathVariable UUID id, @RequestBody @Valid GlucoseDTO dto) {
        var response = GlucoseResponseDTO.from(updateGlucoseUseCase.execute(id, dto));
        return ResponseEntity.ok(ApiResponse.success(response, "Glucose record updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(@PathVariable UUID id) {
        deleteByIdGlucoseUseCase.execute(id);
        return ResponseEntity.ok(ApiResponse.success("Glucose record #" + id + " has been deleted"));
    }
}
