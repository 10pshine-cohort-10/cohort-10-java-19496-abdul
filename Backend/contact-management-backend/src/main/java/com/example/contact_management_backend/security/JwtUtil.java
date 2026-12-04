package com.example.contact_management_backend.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    // Secret Key for signing the JWT
    private final SecretKey key = Keys.secretKeyFor(io.jsonwebtoken.SignatureAlgorithm.HS256);
    private final long JWT_EXPIRATION = 86400000; // 24 hours

    // 1. Token Generate karne ke liye
    public String generateToken(String email) {
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION))
                .signWith(key)
                .compact();
    }

    // 2. Token se Email nikalne ke liye (Error Handling ke sath)
    public String extractEmail(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
        } catch (Exception e) {
            // Agar token expire ho gaya hai, invalid hai, ya kharab hai
            // to crash hone ke bajaye null return karein
            System.out.println("JWT parsing failed: " + e.getMessage());
            return null;
        }
    }
}