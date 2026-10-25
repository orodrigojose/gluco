package dev.rodrigojse.api.interfaces.http.auth;

import dev.rodrigojse.api.application.auth.usecase.LoginUserUseCase;
import dev.rodrigojse.api.application.auth.usecase.RegisterUserUseCase;
import dev.rodrigojse.api.interfaces.http.auth.dto.LoginRequestDTO;
import dev.rodrigojse.api.interfaces.http.auth.dto.RegisterRequestDTO;
import dev.rodrigojse.api.interfaces.http.auth.dto.RegisterResponseDTO;
import dev.rodrigojse.api.interfaces.http.auth.dto.TokenResponseDTO;
import dev.rodrigojse.api.interfaces.http.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final RegisterUserUseCase registerUserUseCase;
    private final LoginUserUseCase loginUserUseCase;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<RegisterResponseDTO>> register(@RequestBody  @Valid RegisterRequestDTO request) throws Exception {
        var user = registerUserUseCase.execute(request);

        RegisterResponseDTO registeredUser = new RegisterResponseDTO(
                user.id(),
                user.email(),
                user.username()
        );

        return ResponseEntity.ok(ApiResponse.success(registeredUser, "User registred successfully!"));
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<ApiResponse<TokenResponseDTO>> login(@RequestBody @Valid LoginRequestDTO loginRequestDTO) throws  Exception {
            return ResponseEntity.ok(ApiResponse.success(loginUserUseCase.execute(loginRequestDTO), "Login successfully!"));
    }

}
