package com.docupath.ai;

import com.docupath.common.ApiException;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OpenAiCompatibleLlmClientTest {
    private final AtomicInteger calls = new AtomicInteger();
    private HttpServer server;

    private LlmClient client(int... statuses) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat/completions", exchange -> {
            try (exchange) {
                exchange.getRequestBody().readAllBytes();
                int status = statuses[Math.min(calls.getAndIncrement(), statuses.length - 1)];
                byte[] body = """
                        {"choices":[{"message":{"content":"ok"}}]}
                        """.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(status, body.length);
                exchange.getResponseBody().write(body);
            }
        });
        server.start();
        return new OpenAiCompatibleLlmClient("http://127.0.0.1:" + server.getAddress().getPort(), "test", "test");
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    @Test
    void retriesTemporaryOutage() throws IOException {
        assertThat(client(503, 200).completeJson("translate", "hello")).isEqualTo("ok");
        assertThat(calls.get()).isEqualTo(2);
    }

    @Test
    void stopsAfterThreeAttemptsAndReportsOutage() throws IOException {
        var client = client(503);
        var error = assertThrows(ApiException.class, () -> client.completeJson("translate", "hello"));
        assertThat(calls.get()).isEqualTo(3);
        assertThat(error.getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(error.getMessage()).contains("503").doesNotContain("AI_API_KEY");
    }

    @Test
    void doesNotRetryInvalidCredentials() throws IOException {
        var client = client(401);
        assertThrows(ApiException.class, () -> client.completeJson("translate", "hello"));
        assertThat(calls.get()).isEqualTo(1);
    }
}
