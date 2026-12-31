package com.example.contact_management_backend.controller;

import com.example.contact_management_backend.dto.ContactDto;
import com.example.contact_management_backend.dto.ContactRequest;
import com.example.contact_management_backend.service.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    @PostMapping
    public ResponseEntity<ContactDto> createContact(
            @Valid @RequestBody ContactRequest request,
            Authentication authentication) {
        String ownerEmail = authentication.getName();
        return ResponseEntity.ok(contactService.createContact(ownerEmail, request));
    }

    @GetMapping
    public ResponseEntity<Page<ContactDto>> getContacts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            Authentication authentication) {
        String ownerEmail = authentication.getName();
        return ResponseEntity.ok(contactService.getContacts(ownerEmail, page, size, search));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContactDto> updateContact(
            @PathVariable Long id,
            @Valid @RequestBody ContactRequest request,
            Authentication authentication) {
        String ownerEmail = authentication.getName();
        return ResponseEntity.ok(contactService.updateContact(id, ownerEmail, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteContact(
            @PathVariable Long id,
            Authentication authentication) {
        String ownerEmail = authentication.getName();
        contactService.deleteContact(id, ownerEmail);
        return ResponseEntity.ok(Map.of("message", "Contact deleted successfully"));
    }
}