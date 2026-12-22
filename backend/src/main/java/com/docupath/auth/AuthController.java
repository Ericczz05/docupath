package com.docupath.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService resets;

    record Profile(@NotBlank(message = "Họ tên không được để trống")
                   @Size(max = 150, message = "Họ tên tối đa 150 ký tự") String fullName) {}

    record PasswordChange(@NotBlank @Size(max = 100) String currentPassword,
                          @NotBlank @Size(min = 8, max = 100, message = "Mật khẩu mới phải từ 8 đến 100 ký tự")
                          String newPassword) {}

    @PatchMapping("/me")
    public UserResponse updateProfile(@AuthenticationPrincipal UserPrincipal principal,
                                      @Valid @RequestBody Profile profile) {
        return authService.updateProfile(principal.id(), profile.fullName());
    }

    @PostMapping("/change-password")
    public ResponseEntity<Void> changePassword(@AuthenticationPrincipal UserPrincipal principal,
                                                @Valid @RequestBody PasswordChange request) {
        authService.changePassword(principal.id(), request.currentPassword(), request.newPassword());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/logout-all")
    public ResponseEntity<Void> logoutAll(@AuthenticationPrincipal UserPrincipal principal) {
        authService.logoutAll(principal.id());
        return ResponseEntity.noContent().build();
    }

    record ForgotPassword(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Email
                          @jakarta.validation.constraints.Size(max = 255) String email) {}

    record ResetPassword(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Email
                         @jakarta.validation.constraints.Size(max = 255) String email,
                         @jakarta.validation.constraints.Pattern(regexp = "\\d{6}",
                                 message = "Mã xác nhận gồm 6 chữ số.")
                         @jakarta.validation.constraints.NotNull String code,
                         @jakarta.validation.constraints.NotBlank
                         @jakarta.validation.constraints.Size(min = 8, max = 100) String password) {}

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgot(@Valid @RequestBody ForgotPassword request) {
        resets.send(request.email());
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> reset(@Valid @RequestBody ResetPassword request) {
        resets.reset(request.email(), request.code(), request.password());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(authService.me(principal.id()));
    }
}
