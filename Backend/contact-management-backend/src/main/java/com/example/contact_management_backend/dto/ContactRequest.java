package com.example.contact_management_backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContactRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String title;

    @Valid
    @NotEmpty(message = "At least one email is required")
    private List<EmailDto> emails;

    @Valid
    @NotEmpty(message = "At least one phone number is required")
    private List<PhoneDto> phones;
}