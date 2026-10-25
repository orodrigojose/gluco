package dev.rodrigojse.api.application.auth.usecase;

import dev.rodrigojse.api.application.user.port.output.RoleRepository;
import dev.rodrigojse.api.application.user.port.output.UserRepository;
import dev.rodrigojse.api.domain.user.Role;
import dev.rodrigojse.api.domain.user.User;
import dev.rodrigojse.api.domain.user.enums.RoleTypeEnum;
import dev.rodrigojse.api.interfaces.http.auth.dto.RegisterRequestDTO;
import dev.rodrigojse.api.interfaces.http.user.dto.UserDTO;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.BadRequestException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class RegisterUserUseCase {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserDTO execute(RegisterRequestDTO dto) throws BadRequestException {
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new BadRequestException("User exists");
        }

        Role role = roleRepository.findByName(RoleTypeEnum.COMMON.name())
                .orElseGet(() -> roleRepository.save(
                        new Role(null, RoleTypeEnum.COMMON.name())
                ));

        User user = new User(
                null,
                dto.getEmail(),
                dto.getUsername(),
                passwordEncoder.encode(dto.getPassword()),
                Set.of(role),
                null,
                null
        );

        User createdUser = userRepository.save(user);
        return new UserDTO(
                createdUser.id(),
                createdUser.email(),
                createdUser.username(),
                createdUser.roles(),
                createdUser.createdAt(),
                createdUser.updatedAt()
        );
    }
}
