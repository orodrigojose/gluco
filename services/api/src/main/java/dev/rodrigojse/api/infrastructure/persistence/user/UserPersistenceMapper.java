package dev.rodrigojse.api.infrastructure.persistence.user;

import dev.rodrigojse.api.domain.user.Role;
import dev.rodrigojse.api.domain.user.User;
import dev.rodrigojse.api.infrastructure.persistence.roles.RolesEntity;

import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class UserPersistenceMapper {
    public UserEntity toEntity(User user) {
        UserEntity entity = new UserEntity();

        entity.setId(user.id());
        entity.setUsername(user.username());
        entity.setEmail(user.email());
        entity.setPassword(user.password());
        entity.setRoles(user.roles().stream().map(this::toEntity).collect(Collectors.toSet()));
        entity.setCreatedAt(user.createdAt());
        entity.setUpdatedAt(user.updatedAt());

        return entity;
    }

    public User toDomain(UserEntity entity) {
        return new User(
                entity.getId(),
                entity.getEmail(),
                entity.getUsername(),
                entity.getPassword(),
                entity.getRoles().stream().map(this::toDomain).collect(Collectors.toSet()),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private RolesEntity toEntity(Role role) {
        return RolesEntity.builder()
                .id(role.id())
                .name(role.name())
                .build();
    }

    private Role toDomain(RolesEntity entity) {
        return new Role(entity.getId(), entity.getName());
    }
}
