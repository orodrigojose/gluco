package dev.rodrigojse.api.infrastructure.security;

import dev.rodrigojse.api.infrastructure.persistence.user.SpringDataUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    private final SpringDataUserRepository repository;
    private final boolean personalProduction;
    private final String adminEmail;
    private final UserDetails registerWorker;

    public UserDetailsServiceImpl(
            SpringDataUserRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${app.personal-production:false}") boolean personalProduction,
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.register-worker.email:}") String workerEmail,
            @Value("${app.register-worker.password:}") String workerPassword) {
        this.repository = repository;
        this.personalProduction = personalProduction;
        this.adminEmail = adminEmail;

        if ((personalProduction || !workerEmail.isBlank() || !workerPassword.isBlank())
                && (workerEmail.isBlank() || workerPassword.isBlank() || workerEmail.equalsIgnoreCase(adminEmail))) {
            throw new IllegalStateException("Configure distinct register-worker credentials.");
        }
        this.registerWorker = workerEmail.isBlank() ? null : User.withUsername(workerEmail)
                .password(passwordEncoder.encode(workerPassword))
                .roles("REGISTER_WORKER")
                .build();
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        if (registerWorker != null && registerWorker.getUsername().equals(username)) {
            return User.withUserDetails(registerWorker).build();
        }
        if (personalProduction && !adminEmail.equals(username)) {
            throw new UsernameNotFoundException("Unknown account");
        }
        return repository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Unknown account"));
    }
}
