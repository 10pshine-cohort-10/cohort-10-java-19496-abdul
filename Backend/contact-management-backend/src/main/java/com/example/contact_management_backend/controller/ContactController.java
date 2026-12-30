package com.example.contact_management_backend.controller;

import com.example.contact_management_backend.dto.ContactDto;
import com.example.contact_management_backend.service.ContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    @GetMapping
    public ResponseEntity<Page<ContactDto>> getContacts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        String ownerEmail = authentication.getName();
        return ResponseEntity.ok(contactService.getContacts(ownerEmail, page, size));
    }
}