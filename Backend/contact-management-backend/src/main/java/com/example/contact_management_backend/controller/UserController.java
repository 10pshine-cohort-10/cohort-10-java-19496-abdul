
package com.example.contact_management_backend.controller;

import com.example.contact_management_backend.dto.UserDto;
import com.example.contact_management_backend.dto.ChangePasswordRequest;
import com.example.contact_management_backend.service.UserService;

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

    // Get User Profile
    @GetMapping("/profile")
    public ResponseEntity<UserDto> getUserProfile(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                userService.getUserProfile(email)
        );
    }

    // Change Password
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        try {
            String email = authentication.getName();

            userService.changePassword(email, request);

            return ResponseEntity.ok(
                    Map.of("message", "Password changed successfully")
            );

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }
}
