package com.diotali.coskas.users.repositories;

import com.diotali.coskas.users.entities.UserToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserTokenRepository extends JpaRepository<UserToken, Long> {

    Optional<UserToken> findByToken(String token);

    @Modifying
    @Query("UPDATE UserToken t SET t.revoked = true WHERE t.userId = :userId AND t.revoked = false")
    void revokeAllByUserId(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM UserToken t WHERE t.expiresAt < :now OR t.revoked = true")
    void deleteExpiredAndRevoked(@Param("now") java.time.LocalDateTime now);
}
