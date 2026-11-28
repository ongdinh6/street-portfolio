package com.streetlens.portfolio.content;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import com.streetlens.portfolio.common.ConflictException;
import com.streetlens.portfolio.common.PortfolioProperties;
import com.streetlens.portfolio.content.domain.EventProject;
import com.streetlens.portfolio.content.domain.Photo;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.domain.Profile;
import com.streetlens.portfolio.content.domain.ServiceOffering;
import com.streetlens.portfolio.content.domain.Testimonial;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/**
 * Bilingual content store backed by the {@code content_revision} table: every save inserts a new row
 * holding the whole document as JSON, and the highest version is the live one.
 *
 * <p>The live document is cached in memory and swapped atomically on save, so reads never hit the
 * database and never see a partially applied edit. Until the first save, {@link DefaultContent} is
 * served. A {@code content.json} left by the earlier file-based store is imported on first start.
 */
@Repository
public class ContentRepository {

    private static final Logger log = LoggerFactory.getLogger(ContentRepository.class);

    /** Older revisions beyond this many are pruned on save. */
    static final int KEEP_REVISIONS = 50;

    private final JdbcClient jdbc;
    private final JsonMapper mapper;
    private final Path legacyFile;
    private volatile StoredContent current;

    public ContentRepository(JdbcClient jdbc, JsonMapper mapper, PortfolioProperties properties) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.legacyFile = properties.dataDir().resolve("content.json").toAbsolutePath().normalize();
        this.current = load();
    }

    private StoredContent load() {
        Optional<StoredContent> latest = jdbc
                .sql("SELECT version, updated_at, body FROM content_revision ORDER BY version DESC LIMIT 1")
                .query(this::mapRow)
                .optional();
        if (latest.isPresent()) {
            log.info("Loaded portfolio content v{} from the database", latest.get().version());
            return latest.get();
        }
        Optional<StoredContent> legacy = readLegacyFile();
        if (legacy.isPresent()) {
            insert(legacy.get());
            log.info("Imported portfolio content v{} from {} into the database", legacy.get().version(), legacyFile);
            return legacy.get();
        }
        log.info("No saved content yet: serving built-in default content until the first save");
        return new StoredContent(0, null, DefaultContent.create());
    }

    private Optional<StoredContent> readLegacyFile() {
        if (!Files.isRegularFile(legacyFile)) {
            return Optional.empty();
        }
        try (InputStream in = Files.newInputStream(legacyFile)) {
            StoredContent stored = mapper.readValue(in, StoredContent.class);
            Instant updatedAt = stored.updatedAt() != null ? stored.updatedAt() : Instant.now();
            return Optional.of(new StoredContent(Math.max(1, stored.version()),
                    updatedAt.truncatedTo(ChronoUnit.MICROS), stored.content()));
        } catch (IOException | JacksonException e) {
            throw new IllegalStateException("Cannot import legacy portfolio content from " + legacyFile, e);
        }
    }

    private StoredContent mapRow(ResultSet rs, int rowNum) throws SQLException {
        OffsetDateTime updatedAt = rs.getObject("updated_at", OffsetDateTime.class);
        PortfolioContent content = mapper.readValue(rs.getString("body"), PortfolioContent.class);
        return new StoredContent(rs.getLong("version"), updatedAt.toInstant(), content);
    }

    /** The current document plus its version. */
    public StoredContent snapshot() {
        return current;
    }

    public PortfolioContent content() {
        return current.content();
    }

    /**
     * Persists {@code content} as version {@code expectedVersion + 1} if nobody saved since
     * {@code expectedVersion} was read.
     *
     * @throws ConflictException when the stored version moved on
     */
    public synchronized StoredContent save(PortfolioContent content, long expectedVersion) {
        if (expectedVersion != current.version()) {
            throw conflict(expectedVersion, current.version());
        }
        // Database timestamps have microsecond precision; truncate so the cached copy equals a reload.
        StoredContent next = new StoredContent(current.version() + 1,
                Instant.now().truncatedTo(ChronoUnit.MICROS), content);
        try {
            insert(next);
        } catch (DuplicateKeyException e) {
            // Another instance saved this version first (the primary key is the lock).
            throw conflict(expectedVersion, next.version());
        }
        jdbc.sql("DELETE FROM content_revision WHERE version <= ?")
                .param(next.version() - KEEP_REVISIONS)
                .update();
        current = next;
        log.info("Saved portfolio content v{}", next.version());
        return next;
    }

    private void insert(StoredContent stored) {
        jdbc.sql("INSERT INTO content_revision (version, updated_at, body) VALUES (?, ?, ?)")
                .param(stored.version())
                .param(stored.updatedAt().atOffset(ZoneOffset.UTC))
                .param(mapper.writeValueAsString(stored.content()))
                .update();
    }

    private static ConflictException conflict(long expected, long now) {
        return new ConflictException("Content was changed elsewhere (now version " + now
                + ", you edited version " + expected + "). Reload and re-apply your edits.");
    }

    public Profile profile() {
        return content().profile();
    }

    public List<PhotoCategory> categories() {
        return content().categories();
    }

    public List<Photo> photos() {
        return content().photos();
    }

    public Optional<Photo> photoById(String id) {
        return photos().stream().filter(p -> p.id().equals(id)).findFirst();
    }

    public List<EventProject> events() {
        return content().events();
    }

    public List<ServiceOffering> services() {
        return content().services();
    }

    public List<Testimonial> testimonials() {
        return content().testimonials();
    }
}
