package com.docupath.auth;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user
) {
    public static AuthResponse bearer(String accessToken, long expiresIn, User user) {
        return new AuthResponse(accessToken, "Bearer", expiresIn, UserResponse.from(user));
    }
}
