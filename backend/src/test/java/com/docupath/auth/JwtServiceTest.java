package com.docupath.auth;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String VALID_SECRET = "0123456789abcdef0123456789abcdef";

    @Test
    void generateAndVerifyTokenRoundTrip() {
        JwtService jwtService = new JwtService(VALID_SECRET, 60_000);
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .email("student@docupath.dev")
                .fullName("Nguyen Van A")
                .build();

        String token = jwtService.generateToken(user);

        assertThat(jwtService.extractUserIdIfValid(token)).contains(userId);
    }

    @Test
    void rejectsTamperedOrForeignSignedToken() {
        JwtService issuer = new JwtService(VALID_SECRET, 60_000);
        JwtService verifier = new JwtService("fedcba9876543210fedcba9876543210", 60_000);
        User user = User.builder().id(UUID.randomUUID()).email("a@b.com").fullName("A").build();

        String token = issuer.generateToken(user);

        assertThat(verifier.extractUserIdIfValid(token)).isEmpty();
        assertThat(issuer.extractUserIdIfValid("not.a.jwt")).isEmpty();
    }

    @Test
    void rejectsShortSecretOnStartup() {
        assertThatThrownBy(() -> new JwtService("too-short", 60_000))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("32 bytes");
    }
}
