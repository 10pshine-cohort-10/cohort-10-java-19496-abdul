package com.example.contact_management_backend.controller;

import com.example.contact_management_backend.dto.ChangePasswordRequest;
import com.example.contact_management_backend.dto.UserDto;
import com.example.contact_management_backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getUserProfile(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(userService.getUserProfile(email));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        String email = authentication.getName();
        userService.changePassword(email, request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    @PostMapping("/profile-picture")
    public ResponseEntity<?> uploadProfilePicture(
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String email = authentication.getName();
        String base64Image = body.get("image");

        if (base64Image == null || base64Image.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Image is required"));
        }

        userService.updateProfilePicture(email, base64Image);
        return ResponseEntity.ok(Map.of("message", "Profile picture updated"));
    }
}