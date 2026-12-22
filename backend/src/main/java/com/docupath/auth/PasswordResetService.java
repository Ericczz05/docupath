package com.docupath.auth;

import com.docupath.common.ApiException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Slf4j
@Service
@EnableAsync
@RequiredArgsConstructor
public class PasswordResetService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int VALID_SECONDS = 900;
    private static final int RESEND_SECONDS = 60;
    private final UserRepository users;
    private final JavaMailSender mail;
    private final PasswordEncoder encoder;

    @Value("${FRONTEND_URL:http://localhost:5173}")
    private String frontend;

    @Value("${SMTP_FROM:no-reply@docupath.local}")
    private String sender;

    @Async
    @Transactional
    public void send(String email) {
        User user = users.findLockedByEmailIgnoreCase(email).orElse(null);
        Instant now = Instant.now();
        if (user == null || (user.getResetExpiresAt() != null
                && user.getResetExpiresAt().isAfter(now.plusSeconds(VALID_SECONDS - RESEND_SECONDS)))) {
            return;
        }
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String token = HexFormat.of().formatHex(bytes);
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(sender);
        message.setTo(user.getEmail());
        message.setSubject("Đặt lại mật khẩu DocuPath");
        message.setText("Mở liên kết sau để đặt mật khẩu mới trong vòng 15 phút.\n\n"
                + frontend.replaceFirst("/+$", "") + "/reset-password#" + token
                + "\n\nNếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua thư này.");
        try {
            mail.send(message);
        } catch (MailException ex) {
            log.error("Password reset delivery failed ({})", ex.getClass().getSimpleName());
            return;
        }
        user.setResetDigest(digest(token));
        user.setResetExpiresAt(now.plusSeconds(VALID_SECONDS));
    }

    @Transactional
    public void reset(String token, String password) {
        User user = users.findByResetDigest(digest(token))
                .filter(candidate -> candidate.getResetExpiresAt() != null
                        && candidate.getResetExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST,
                        "Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới."));
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Mật khẩu quá dài, vui lòng dùng tối đa 72 byte UTF-8.");
        }
        user.setPasswordHash(encoder.encode(password));
        user.setSessionVersion(UUID.randomUUID());
        user.setResetDigest(null);
        user.setResetExpiresAt(null);
    }

    private String digest(String token) {
        return org.apache.commons.codec.digest.DigestUtils.sha256Hex(token);
    }
}
