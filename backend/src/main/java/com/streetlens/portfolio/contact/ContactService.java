package com.streetlens.portfolio.contact;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Stores enquiries in memory and logs them. Replace {@link #submit} with an email / CRM / database
 * integration for production use.
 */
@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);
    private static final int MAX_STORED = 500;

    private final List<ContactMessage> inbox = new CopyOnWriteArrayList<>();
    private final Clock clock;

    public ContactService() {
        this(Clock.systemUTC());
    }

    ContactService(Clock clock) {
        this.clock = clock;
    }

    public ContactMessage submit(ContactRequest request) {
        ContactMessage message = new ContactMessage(
                UUID.randomUUID().toString(),
                request.name().trim(),
                request.email().trim(),
                request.projectType() == null ? null : request.projectType().trim(),
                request.message().trim(),
                Instant.now(clock));
        if (inbox.size() >= MAX_STORED) {
            inbox.remove(0);
        }
        inbox.add(message);
        log.info("New enquiry {} from {} <{}> [{}]", message.id(), message.name(), message.email(), message.projectType());
        return message;
    }

    public List<ContactMessage> inbox() {
        return List.copyOf(inbox);
    }
}
