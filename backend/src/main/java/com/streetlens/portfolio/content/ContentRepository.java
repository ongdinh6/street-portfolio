package com.streetlens.portfolio.content;

import static java.nio.file.StandardCopyOption.ATOMIC_MOVE;
import static java.nio.file.StandardCopyOption.REPLACE_EXISTING;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
 * Bilingual content store backed by a single JSON file ({@code <data-dir>/content.json}).
 *
 * <p>The whole document is held in memory and swapped atomically on save, so reads never see a
 * partially applied edit. Until the first save, {@link DefaultContent} is served.
 */
@Repository
public class ContentRepository {

    private static final Logger log = LoggerFactory.getLogger(ContentRepository.class);

    private final Path file;
    private final JsonMapper mapper;
    private volatile StoredContent current;

    public ContentRepository(PortfolioProperties properties, JsonMapper mapper) {
        this.file = properties.dataDir().resolve("content.json").toAbsolutePath().normalize();
        this.mapper = mapper;
        this.current = load();
    }

    private StoredContent load() {
        if (!Files.isRegularFile(file)) {
            log.info("No {} yet: serving built-in default content until the first save", file);
            return new StoredContent(0, null, DefaultContent.create());
        }
        try (InputStream in = Files.newInputStream(file)) {
            StoredContent stored = mapper.readValue(in, StoredContent.class);
            log.info("Loaded portfolio content v{} from {}", stored.version(), file);
            return stored;
        } catch (IOException | JacksonException e) {
            throw new IllegalStateException("Cannot read portfolio content from " + file, e);
        }
    }

    /** The current document plus its version. */
    public StoredContent snapshot() {
        return current;
    }

    public PortfolioContent content() {
        return current.content();
    }

    /**
     * Persists {@code content} if nobody saved since {@code expectedVersion} was read.
     *
     * @throws ConflictException when the stored version moved on
     */
    public synchronized StoredContent save(PortfolioContent content, long expectedVersion) {
        if (expectedVersion != current.version()) {
            throw new ConflictException("Content was changed elsewhere (now version " + current.version()
                    + ", you edited version " + expectedVersion + "). Reload and re-apply your edits.");
        }
        StoredContent next = new StoredContent(current.version() + 1, Instant.now(), content);
        write(next);
        current = next;
        log.info("Saved portfolio content v{} to {}", next.version(), file);
        return next;
    }

    /** Write to a temp file then rename, so a crash mid-write never leaves a truncated content.json. */
    private void write(StoredContent stored) {
        Path tmp = null;
        try {
            Files.createDirectories(file.getParent());
            tmp = Files.createTempFile(file.getParent(), "content-", ".json.tmp");
            try (OutputStream out = Files.newOutputStream(tmp)) {
                mapper.writerWithDefaultPrettyPrinter().writeValue(out, stored);
            }
            try {
                Files.move(tmp, file, REPLACE_EXISTING, ATOMIC_MOVE);
            } catch (AtomicMoveNotSupportedException e) {
                Files.move(tmp, file, REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot write portfolio content to " + file, e);
        } finally {
            if (tmp != null) {
                try {
                    Files.deleteIfExists(tmp);
                } catch (IOException ignored) {
                    // best effort
                }
            }
        }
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
