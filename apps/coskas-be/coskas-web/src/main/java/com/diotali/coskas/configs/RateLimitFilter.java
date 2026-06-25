package com.diotali.coskas.configs;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {

    // Auth: 10 tentatives/minute par IP (anti brute-force)
    private final Map<String, Bucket> authBuckets = new ConcurrentHashMap<>();
    // API générale: 200 requêtes/minute par IP
    private final Map<String, Bucket> apiBuckets  = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        String path = req.getRequestURI();
        String ip   = resolveClientIp(req);

        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/refresh")) {
            if (!authBuckets.computeIfAbsent(ip, k -> buildBucket(10, Duration.ofMinutes(1))).tryConsume(1)) {
                log.warn("[RATE LIMIT] Auth bloqué — IP={} path={}", ip, path);
                reject(res, "Trop de tentatives de connexion. Réessayez dans 1 minute.");
                return;
            }
        } else if (path.startsWith("/api/")) {
            if (!apiBuckets.computeIfAbsent(ip, k -> buildBucket(200, Duration.ofMinutes(1))).tryConsume(1)) {
                log.warn("[RATE LIMIT] API bloqué — IP={} path={}", ip, path);
                reject(res, "Trop de requêtes. Réessayez dans quelques secondes.");
                return;
            }
        }

        chain.doFilter(req, res);
    }

    private Bucket buildBucket(long capacity, Duration period) {
        return Bucket.builder()
                .addLimit(Bandwidth.simple(capacity, period))
                .build();
    }

    private void reject(HttpServletResponse res, String message) throws IOException {
        res.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"status\":429,\"error\":\"TOO_MANY_REQUESTS\",\"message\":\"" + message + "\"}");
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
