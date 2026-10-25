package dev.rodrigojse.api.application.auth.usecase;

import dev.rodrigojse.api.infrastructure.security.TokenProvider;
import dev.rodrigojse.api.interfaces.http.auth.dto.LoginRequestDTO;
import dev.rodrigojse.api.interfaces.http.auth.dto.TokenResponseDTO;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginUserUseCase {
    private final AuthenticationManager authenticationManager;
    private final TokenProvider tokenProvider;

    @Value("${jwt.expiration}")
    private long expirationTime;

    public TokenResponseDTO execute(LoginRequestDTO dto) throws Exception {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword())
            );
            return new TokenResponseDTO(tokenProvider.generateToken(authentication), expirationTime);
        } catch (BadCredentialsException exception) {
            throw new BadRequestException("Invalid credentials.");
        }
    }
}
