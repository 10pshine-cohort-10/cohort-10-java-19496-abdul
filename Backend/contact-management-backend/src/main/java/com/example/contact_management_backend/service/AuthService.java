package com.example.contact_management_backend.service;

import com.example.contact_management_backend.dto.LoginRequest;
import com.example.contact_management_backend.dto.RegisterRequest;
import com.example.contact_management_backend.entity.User;
import com.example.contact_management_backend.repository.UserRepository;
import com.example.contact_management_backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // In-memory blacklist of revoked tokens (until expiry)
    private final Set<String> tokenBlacklist = Collections.synchronizedSet(new HashSet<>());

    // 1. Registration Logic (Collision Check ke sath)
    public String registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already in use!");
        }
        if (userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new RuntimeException("Phone number is already in use!");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        userRepository.save(user);
        return "User registered successfully!";
    }

    // 2. Login Logic (Collision Prevention aur Generic Error ke sath)
    public String loginUser(LoginRequest request) {
        User user;
        if (request.getEmail().contains("@")) {
            user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        } else {
            user = userRepository.findByPhoneNumber(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        }

        // Check karein ke user ne Email daala hai ya Phone Number
        if (request.getEmail().contains("@")) {
            // Agar Email hai to sirf Email column se dhoondein
            user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        } else {
            // Agar Phone number hai to sirf Phone column se dhoondein
            user = userRepository.findByPhoneNumber(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        }

        // Password verify karein
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        // Token return karein
        return jwtUtil.generateToken(user.getEmail());
    }

    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            tokenBlacklist.add(token);
        }
    }

    public boolean isTokenBlacklisted(String token) {
        return token != null && tokenBlacklist.contains(token);
    }
}