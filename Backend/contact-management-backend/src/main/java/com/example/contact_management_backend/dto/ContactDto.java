package com.example.contact_management_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContactDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String title;
    private List<EmailDto> emails;
    private List<PhoneDto> phones;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}