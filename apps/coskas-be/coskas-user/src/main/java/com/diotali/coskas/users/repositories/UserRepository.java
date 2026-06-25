package com.diotali.coskas.users.repositories;

import com.diotali.coskas.users.entities.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.Set;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByTelephoneAndDeletedAtIsNull(String telephone);

    Optional<User> findByEmailAndDeletedAtIsNull(String email);

    boolean existsByTelephone(String telephone);

    boolean existsByEmail(String email);

    @Query("""
            SELECT u FROM User u
            WHERE u.deletedAt IS NULL
              AND (:sectionId IS NULL OR u.gestionSectionId = :sectionId)
              AND (:role IS NULL OR CAST(u.role AS string) = :role)
              AND (:search = '' OR
                   LOWER(u.telephone) LIKE LOWER(CONCAT('%', :search, '%')) OR
                   LOWER(COALESCE(u.email, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<User> findAllFiltered(@Param("sectionId") Long sectionId,
                               @Param("role") String role,
                               @Param("search") String search,
                               Pageable pageable);

    /** Filtre par un ensemble de sections (pour ADMIN_REGIONAL et ADMIN_SECTION). */
    @Query("""
            SELECT u FROM User u
            WHERE u.deletedAt IS NULL
              AND u.gestionSectionId IN :sectionIds
              AND (:role IS NULL OR CAST(u.role AS string) = :role)
              AND (:search = '' OR
                   LOWER(u.telephone) LIKE LOWER(CONCAT('%', :search, '%')) OR
                   LOWER(COALESCE(u.email, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<User> findAllFilteredByScopes(@Param("sectionIds") Set<Long> sectionIds,
                                       @Param("role") String role,
                                       @Param("search") String search,
                                       Pageable pageable);
}
