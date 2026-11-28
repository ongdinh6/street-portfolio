package com.streetlens.portfolio.contact;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Stores enquiries in the {@code contact_message} table and logs them; read back via the admin API. */
@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    /** Upper bound on what {@link #inbox(int)} returns in one call. */
    public static final int MAX_PAGE = 200;

    private final JdbcClient jdbc;
    private final Clock clock;

    @Autowired
    public ContactService(JdbcClient jdbc) {
        this(jdbc, Clock.systemUTC());
    }

    ContactService(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    public ContactMessage submit(ContactRequest request) {
        ContactMessage message = new ContactMessage(
                UUID.randomUUID().toString(),
                request.name().trim(),
                request.email().trim(),
                request.projectType() == null || request.projectType().isBlank() ? null : request.projectType().trim(),
                request.message().trim(),
                Instant.now(clock).truncatedTo(ChronoUnit.MICROS));
        jdbc.sql("""
                INSERT INTO contact_message (id, name, email, project_type, message, received_at)
                VALUES (?, ?, ?, ?, ?, ?)""")
                .param(message.id())
                .param(message.name())
                .param(message.email())
                .param(message.projectType())
                .param(message.message())
                .param(message.receivedAt().atOffset(ZoneOffset.UTC))
                .update();
        log.info("New enquiry {} from {} <{}> [{}]", message.id(), message.name(), message.email(), message.projectType());
        return message;
    }

    /** Newest first. */
    public List<ContactMessage> inbox(int limit) {
        return jdbc.sql("""
                SELECT id, name, email, project_type, message, received_at
                FROM contact_message ORDER BY received_at DESC LIMIT ?""")
                .param(Math.clamp(limit, 1, MAX_PAGE))
                .query(ContactService::mapRow)
                .list();
    }

    private static ContactMessage mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new ContactMessage(
                rs.getString("id"),
                rs.getString("name"),
                rs.getString("email"),
                rs.getString("project_type"),
                rs.getString("message"),
                rs.getObject("received_at", OffsetDateTime.class).toInstant());
    }
}
