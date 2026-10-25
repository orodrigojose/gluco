package dev.rodrigojse.api.interfaces.http.user;

import dev.rodrigojse.api.application.user.usecase.DeleteByIdUserUseCase;
import dev.rodrigojse.api.application.user.usecase.GetAllUserUseCase;
import dev.rodrigojse.api.application.user.usecase.GetByIdUserUseCase;
import dev.rodrigojse.api.interfaces.http.user.dto.UserDTO;
import dev.rodrigojse.api.interfaces.http.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@Validated
@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/v1/user/")
public class UserController {
    private final GetAllUserUseCase getAllUserUseCase;
    private final GetByIdUserUseCase getByIdUserUseCase;
    private final DeleteByIdUserUseCase deleteByIdUserUseCase;

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(getAllUserUseCase.execute(), "Users retrieved successfully."));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(getByIdUserUseCase.execute(id), "User retrieved successfully."));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> deleteUserById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(deleteByIdUserUseCase.execute(id), "User deleted successfully!"));
    }
}
