package com.example.contact_management_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailDto {

    @NotBlank(message = "Email label is required")
    private String label;

    @NotBlank(message = "Email address is required")
    @Email(message = "Invalid email format")
    private String address;
}