package dev.rodrigojse.api.infrastructure.persistence.user;

import dev.rodrigojse.api.application.user.port.output.RoleRepository;
import dev.rodrigojse.api.application.user.port.output.UserRepository;
import dev.rodrigojse.api.domain.user.Role;
import dev.rodrigojse.api.domain.user.User;
import dev.rodrigojse.api.domain.user.enums.RoleTypeEnum;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
@RequiredArgsConstructor
public class AdminUserSeed implements ApplicationRunner {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String email;

    @Value("${app.admin.username}")
    private String username;

    @Value("${app.admin.password}")
    private String password;

    @Override
    public void run(ApplicationArguments args) {
        Role adminRole = roleRepository.findByName(RoleTypeEnum.ADMIN.name())
                .orElseGet(() -> roleRepository.save(new Role(null, RoleTypeEnum.ADMIN.name())));

        if (userRepository.findByEmail(email).isPresent()) {
            return;
        }

        String adminUsername = username;
        int suffix = 1;
        while (userRepository.existsByUsername(adminUsername)) {
            adminUsername = username + "-" + suffix++;
        }

        User admin = new User(
                null,
                email,
                adminUsername,
                passwordEncoder.encode(password),
                Set.of(adminRole),
                null,
                null
        );

        userRepository.save(admin);
    }
}
