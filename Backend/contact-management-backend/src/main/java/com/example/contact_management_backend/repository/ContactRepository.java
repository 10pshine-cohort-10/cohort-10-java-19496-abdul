package com.example.contact_management_backend.repository;

import com.example.contact_management_backend.entity.Contact;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    Page<Contact> findByOwnerEmail(String ownerEmail, Pageable pageable);

    Page<Contact> findByOwnerEmailAndFirstNameContainingIgnoreCaseOrOwnerEmailAndLastNameContainingIgnoreCase(
            String ownerEmail1, String firstName,
            String ownerEmail2, String lastName,
            Pageable pageable
    );
}