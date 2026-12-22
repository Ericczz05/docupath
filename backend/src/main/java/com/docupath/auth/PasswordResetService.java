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
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@EnableAsync
@RequiredArgsConstructor
public class PasswordResetService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int VALID_SECONDS = 900;
    private static final int RESEND_SECONDS = 60;
    private static final int MAX_ATTEMPTS = 5;
    private final UserRepository users;
    private final JavaMailSender mail;
    private final PasswordEncoder encoder;

    @Value("${SMTP_FROM:no-reply@docupath.local}")
    private String sender;

    @Async
    @Transactional
    public void send(String email) {
        User user = users.findLockedByEmailIgnoreCase(email.trim()).orElse(null);
        Instant now = Instant.now();
        if (user == null || (user.getResetExpiresAt() != null
                && user.getResetExpiresAt().isAfter(now.plusSeconds(VALID_SECONDS - RESEND_SECONDS)))) {
            return;
        }
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(sender);
        message.setTo(user.getEmail());
        message.setSubject("Mã xác nhận đặt lại mật khẩu DocuPath");
        message.setText("Mã xác nhận đặt lại mật khẩu của bạn là: " + code
                + "\n\nMã có hiệu lực trong 15 phút."
                + "\nNếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua thư này.");
        try {
            mail.send(message);
        } catch (MailException ex) {
            log.error("Password reset delivery failed ({})", ex.getClass().getSimpleName());
            return;
        }
        user.setResetDigest(digest(user.getId(), code));
        user.setResetExpiresAt(now.plusSeconds(VALID_SECONDS));
        user.setResetAttempts(0);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public void reset(String email, String code, String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Mật khẩu quá dài, vui lòng dùng tối đa 72 byte UTF-8.");
        }
        User user = users.findLockedByEmailIgnoreCase(email.trim())
                .filter(candidate -> candidate.getResetDigest() != null
                        && candidate.getResetExpiresAt() != null
                        && candidate.getResetExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST,
                        "Mã xác nhận không hợp lệ hoặc đã hết hạn. Hãy yêu cầu mã mới."));
        byte[] expected = user.getResetDigest().getBytes(StandardCharsets.UTF_8);
        byte[] actual = digest(user.getId(), code).getBytes(StandardCharsets.UTF_8);
        if (!MessageDigest.isEqual(expected, actual)) {
            int attempts = user.getResetAttempts() + 1;
            if (attempts >= MAX_ATTEMPTS) {
                user.setResetDigest(null);
                user.setResetExpiresAt(null);
                user.setResetAttempts(0);
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Bạn đã nhập sai quá 5 lần. Mã đã bị hủy, hãy yêu cầu mã mới.");
            }
            user.setResetAttempts(attempts);
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Mã xác nhận không đúng. Còn " + (MAX_ATTEMPTS - attempts) + " lần thử.");
        }
        user.setPasswordHash(encoder.encode(password));
        user.setSessionVersion(UUID.randomUUID());
        user.setResetDigest(null);
        user.setResetExpiresAt(null);
        user.setResetAttempts(0);
    }

    private String digest(UUID userId, String code) {
        return org.apache.commons.codec.digest.DigestUtils.sha256Hex(userId + ":" + code);
    }
}
