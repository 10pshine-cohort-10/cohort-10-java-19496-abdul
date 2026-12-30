package com.example.contact_management_backend.service;

import com.example.contact_management_backend.dto.ContactDto;
import com.example.contact_management_backend.dto.ContactRequest;
import com.example.contact_management_backend.dto.EmailDto;
import com.example.contact_management_backend.dto.PhoneDto;
import com.example.contact_management_backend.entity.Contact;
import com.example.contact_management_backend.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;

    @Transactional
    public ContactDto createContact(String ownerEmail, ContactRequest request) {
        Contact contact = Contact.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .title(request.getTitle())
                .ownerEmail(ownerEmail)
                .emails(request.getEmails().stream()
                        .map(e -> new Contact.EmailEntry(e.getLabel(), e.getAddress()))
                        .collect(Collectors.toList()))
                .phones(request.getPhones().stream()
                        .map(p -> new Contact.PhoneEntry(p.getLabel(), p.getNumber()))
                        .collect(Collectors.toList()))
                .build();

        Contact saved = contactRepository.save(contact);
        return mapToDto(saved);
    }

    public Page<ContactDto> getContacts(String ownerEmail, int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("firstName").ascending());

        if (search != null && !search.trim().isEmpty()) {
            return contactRepository
                    .findByOwnerEmailAndFirstNameContainingIgnoreCaseOrOwnerEmailAndLastNameContainingIgnoreCase(
                            ownerEmail, search.trim(),
                            ownerEmail, search.trim(),
                            pageable
                    )
                    .map(this::mapToDto);
        }

        return contactRepository.findByOwnerEmail(ownerEmail, pageable).map(this::mapToDto);
    }

    @Transactional
    public ContactDto updateContact(Long id, String ownerEmail, ContactRequest request) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contact not found"));

        if (!contact.getOwnerEmail().equals(ownerEmail)) {
            throw new RuntimeException("You are not allowed to update this contact");
        }

        contact.setFirstName(request.getFirstName());
        contact.setLastName(request.getLastName());
        contact.setTitle(request.getTitle());

        contact.getEmails().clear();
        contact.getEmails().addAll(request.getEmails().stream()
                .map(e -> new Contact.EmailEntry(e.getLabel(), e.getAddress()))
                .collect(Collectors.toList()));

        contact.getPhones().clear();
        contact.getPhones().addAll(request.getPhones().stream()
                .map(p -> new Contact.PhoneEntry(p.getLabel(), p.getNumber()))
                .collect(Collectors.toList()));

        Contact saved = contactRepository.save(contact);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteContact(Long id, String ownerEmail) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contact not found"));

        if (!contact.getOwnerEmail().equals(ownerEmail)) {
            throw new RuntimeException("You are not allowed to delete this contact");
        }

        contactRepository.delete(contact);
    }

    private ContactDto mapToDto(Contact contact) {
        return ContactDto.builder()
                .id(contact.getId())
                .firstName(contact.getFirstName())
                .lastName(contact.getLastName())
                .title(contact.getTitle())
                .emails(contact.getEmails().stream()
                        .map(e -> new EmailDto(e.getLabel(), e.getAddress()))
                        .collect(Collectors.toList()))
                .phones(contact.getPhones().stream()
                        .map(p -> new PhoneDto(p.getLabel(), p.getNumber()))
                        .collect(Collectors.toList()))
                .createdAt(contact.getCreatedAt())
                .updatedAt(contact.getUpdatedAt())
                .build();
    }
}