package com.example.contact_management_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank
    private String email; // User email ya phone number dono daal sakta hai

    @NotBlank
    private String password;
}
