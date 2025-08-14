package com.ssafy.uisadang.backend.security.jwt;

import com.ssafy.uisadang.backend.constants.UserRole;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private static final String MEMBER_ID = "member_id";
    private static final Long TOKEN_EXPIRATION_TIME = 24 * 60 * 60 * 1000L;

    @Value("${jwt.secret}")
    private String JWT_SECRET;

    @PostConstruct
    protected void init() {
        JWT_SECRET = Base64.getEncoder().encodeToString(JWT_SECRET.getBytes(StandardCharsets.UTF_8));
    }

    // 토큰 발급
    public String generateToken(Long id, String name, UserRole role) {
        return Jwts.builder()
                .setHeaderParam(Header.TYPE, Header.JWT_TYPE) // Header
                .claim(MEMBER_ID, id) // Claim
                .claim("name", name)
                .claim("role", role.name())
                .signWith(getSigningKey()) // Signature
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + TOKEN_EXPIRATION_TIME))
                .compact();
    }

    private SecretKey getSigningKey() {
        // 이미 인코딩된 JWT_SECRET 사용
        return Keys.hmacShaKeyFor(JWT_SECRET.getBytes());
    }

    // 토큰 유효성 검증
    public JwtValidationType validateToken(String token) {
        try {
            final Claims claims = getBody(token);
            return JwtValidationType.VALID_JWT;
        } catch (MalformedJwtException ex) {
            return JwtValidationType.INVALID_JWT_TOKEN;
        } catch (ExpiredJwtException ex) {
            return JwtValidationType.EXPIRED_JWT_TOKEN;
        } catch (UnsupportedJwtException ex) {
            return JwtValidationType.UNSUPPORTED_JWT_TOKEN;
        } catch (IllegalArgumentException ex) {
            return JwtValidationType.EMPTY_JWT;
        }
    }

    // JWT에서 claims 파싱
    private Claims getBody(final String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // claims 반환
    public Claims getUserFromJwt(String token) {
//        Claims claims = getBody(token);
//        return claims.get(MEMBER_ID, Long.class);
        return getBody(token);
    }
}