package com.docupath.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

    @org.springframework.boot.test.mock.mockito.MockBean
    private org.springframework.mail.javamail.JavaMailSender mail;

    @Test
    void resetsOnceAndInvalidatesOldSessions() throws Exception {
        String email = "reset@example.test";
        var registration = new RegisterRequest(email, "Before123", "Test");
        var response = mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(registration)))
                .andExpect(status().isCreated()).andReturn().getResponse();
        String jwt = objectMapper.readTree(response.getContentAsByteArray()).get("accessToken").asText();
        mockMvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(java.util.Map.of("email", email))))
                .andExpect(status().isAccepted());
        var capture = org.mockito.ArgumentCaptor.forClass(org.springframework.mail.SimpleMailMessage.class);
        org.mockito.Mockito.verify(mail, org.mockito.Mockito.timeout(5000)).send(capture.capture());
        org.awaitility.Awaitility.await().until(() ->
                userRepository.findByEmailIgnoreCase(email).orElseThrow().getResetDigest() != null);
        var matcher = java.util.regex.Pattern.compile("\\b(\\d{6})\\b").matcher(capture.getValue().getText());
        org.assertj.core.api.Assertions.assertThat(matcher.find()).isTrue();
        String code = matcher.group(1);
        String wrongCode = code.equals("000000") ? "111111" : "000000";
        mockMvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(
                                java.util.Map.of("email", email, "code", wrongCode, "password", "After1234"))))
                .andExpect(status().isBadRequest());
        org.assertj.core.api.Assertions.assertThat(
                userRepository.findByEmailIgnoreCase(email).orElseThrow().getResetAttempts()).isEqualTo(1);
        byte[] body = objectMapper.writeValueAsBytes(
                java.util.Map.of("email", email, "code", code, "password", "After1234"));
        mockMvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + jwt))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(new LoginRequest(email, "After1234"))))
                .andExpect(status().isOk());
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void managesOwnProfileAndRevokesSessions() throws Exception {
        String email = "profile@example.test";
        var registration = new RegisterRequest(email, "Before123", "Test");
        var response = mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(registration)))
                .andExpect(status().isCreated()).andReturn().getResponse();
        String bearer = "Bearer " + objectMapper.readTree(response.getContentAsByteArray()).get("accessToken").asText();
        mockMvc.perform(patch("/api/auth/me").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Test\"}")).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/auth/me").header(HttpHeaders.AUTHORIZATION, bearer)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"  \"}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(patch("/api/auth/me").header(HttpHeaders.AUTHORIZATION, bearer)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"  Minh Anh  \"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Minh Anh"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        for (var invalid : java.util.List.of(new AuthController.PasswordChange("wrong", "After1234"),
                new AuthController.PasswordChange("Before123", "Before123"),
                new AuthController.PasswordChange("Before123", "short"))) {
            mockMvc.perform(post("/api/auth/change-password").header(HttpHeaders.AUTHORIZATION, bearer)
                            .contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsBytes(invalid)))
                    .andExpect(status().isBadRequest());
        }
        mockMvc.perform(post("/api/auth/change-password").header(HttpHeaders.AUTHORIZATION, bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsBytes(
                                new AuthController.PasswordChange("Before123", "After1234"))))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/auth/me").header(HttpHeaders.AUTHORIZATION, bearer)).andExpect(status().isUnauthorized());
        var login = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(new LoginRequest(email, "After1234"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.user.fullName").value("Minh Anh"))
                .andReturn().getResponse();
        String fresh = "Bearer " + objectMapper.readTree(login.getContentAsByteArray()).get("accessToken").asText();
        mockMvc.perform(post("/api/auth/logout-all").header(HttpHeaders.AUTHORIZATION, fresh))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/auth/me").header(HttpHeaders.AUTHORIZATION, fresh)).andExpect(status().isUnauthorized());
    }

    @Test
    void registerLoginAndAccessMeWithJwt() throws Exception {
        RegisterRequest registerReq = new RegisterRequest("User@DocuPath.dev", "Password123!", "Nguyen Minh");

        MvcResult registerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("user@docupath.dev"))
                .andExpect(jsonPath("$.user.fullName").value("Nguyen Minh"))
                .andReturn();

        JsonNode registerBody = objectMapper.readTree(registerResult.getResponse().getContentAsString());
        String token = registerBody.get("accessToken").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("user@docupath.dev"))
                .andExpect(jsonPath("$.fullName").value("Nguyen Minh"));

        LoginRequest loginReq = new LoginRequest("user@docupath.dev", "Password123!");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("user@docupath.dev"));
    }

    @Test
    void rejectsDuplicateEmailWithStructuredApiError() throws Exception {
        RegisterRequest req = new RegisterRequest("dup@docupath.dev", "Password123!", "User One");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.message").isNotEmpty())
                .andExpect(jsonPath("$.path").value("/api/auth/register"));
    }

    @Test
    void rejectsUnauthorizedAccessAndWrongCredentials() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.path").value("/api/auth/me"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest("missing@docupath.dev", "wrongpass"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.path").value("/api/auth/login"));
    }

    @Test
    void rejectsInvalidRegisterPayloadWithBadRequest() throws Exception {
        RegisterRequest invalid = new RegisterRequest("not-an-email", "123", "");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.path").value("/api/auth/register"));
    }
}
