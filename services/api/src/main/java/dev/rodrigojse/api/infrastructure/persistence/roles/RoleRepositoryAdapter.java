package dev.rodrigojse.api.infrastructure.persistence.roles;

import dev.rodrigojse.api.application.user.port.output.RoleRepository;
import dev.rodrigojse.api.domain.user.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RoleRepositoryAdapter implements RoleRepository {
    private final SpringDataRolesRepository repository;

    @Override
    public Optional<Role> findByName(String name) {
        return repository.findByName(name).map(this::toDomain);
    }

    @Override
    public Role save(Role role) {
        RolesEntity entity = RolesEntity.builder().id(role.id()).name(role.name()).build();
        return toDomain(repository.save(entity));
    }

    private Role toDomain(RolesEntity entity) {
        return new Role(entity.getId(), entity.getName());
    }
}
