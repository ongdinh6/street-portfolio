package com.streetlens.portfolio.admin;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.streetlens.portfolio.common.PortfolioProperties;
import com.streetlens.portfolio.common.ValidationException;

/**
 * Stores dashboard image uploads in the {@code uploaded_image} table under random names; they are
 * served at {@code /uploads/<name>} by {@link UploadController}. The file type is decided from the
 * file's own bytes, not the client-supplied content type, and only raster images are accepted (no SVG,
 * which can carry script). Files left in {@code <data-dir>/uploads} by the earlier file-based store are
 * imported on startup.
 */
@Service
public class UploadService {

    private static final Logger log = LoggerFactory.getLogger(UploadService.class);

    public static final String URL_PREFIX = "/uploads/";

    /** Names this service generates: {@code <uuid>.<ext>}. Anything else is never looked up. */
    static final Pattern NAME = Pattern.compile("[0-9a-f-]{36}\\.(jpg|png|gif|webp|avif)");

    private static final Map<String, String> CONTENT_TYPES = Map.of(
            ".jpg", "image/jpeg", ".png", "image/png", ".gif", "image/gif",
            ".webp", "image/webp", ".avif", "image/avif");

    private final JdbcClient jdbc;

    public UploadService(JdbcClient jdbc, PortfolioProperties properties) {
        this.jdbc = jdbc;
        importLegacyFiles(properties.dataDir().resolve("uploads").toAbsolutePath().normalize());
    }

    public record StoredImage(String contentType, byte[] data) {}

    /** @return the public URL of the stored image */
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ValidationException(Map.of("file", "required"));
        }
        try {
            byte[] data = file.getBytes();
            String ext = detectExtension(Arrays.copyOf(data, Math.min(16, data.length)));
            if (ext == null) {
                throw new ValidationException(Map.of("file", "unsupportedType"));
            }
            String name = UUID.randomUUID() + ext;
            insert(name, CONTENT_TYPES.get(ext), data);
            return URL_PREFIX + name;
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read upload", e);
        }
    }

    public Optional<StoredImage> find(String name) {
        if (name == null || !NAME.matcher(name).matches()) {
            return Optional.empty();
        }
        return jdbc.sql("SELECT content_type, data FROM uploaded_image WHERE name = ?")
                .param(name)
                .query((rs, i) -> new StoredImage(rs.getString("content_type"), rs.getBytes("data")))
                .optional();
    }

    private void insert(String name, String contentType, byte[] data) {
        jdbc.sql("INSERT INTO uploaded_image (name, content_type, data, created_at) VALUES (?, ?, ?, ?)")
                .param(name)
                .param(contentType)
                .param(data)
                .param(OffsetDateTime.now(ZoneOffset.UTC))
                .update();
    }

    private void importLegacyFiles(Path dir) {
        if (!Files.isDirectory(dir)) {
            return;
        }
        int imported = 0;
        try (DirectoryStream<Path> files = Files.newDirectoryStream(dir)) {
            for (Path f : files) {
                String name = f.getFileName().toString();
                if (!Files.isRegularFile(f) || !NAME.matcher(name).matches() || exists(name)) {
                    continue;
                }
                byte[] data = Files.readAllBytes(f);
                String ext = detectExtension(Arrays.copyOf(data, Math.min(16, data.length)));
                if (ext != null) {
                    insert(name, CONTENT_TYPES.get(ext), data);
                    imported++;
                }
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot import legacy uploads from " + dir, e);
        }
        if (imported > 0) {
            log.info("Imported {} uploaded image(s) from {} into the database", imported, dir);
        }
    }

    private boolean exists(String name) {
        return jdbc.sql("SELECT COUNT(*) FROM uploaded_image WHERE name = ?").param(name).query(Long.class).single() > 0;
    }

    static String detectExtension(byte[] h) {
        if (startsWith(h, 0, 0xFF, 0xD8, 0xFF)) {
            return ".jpg";
        }
        if (startsWith(h, 0, 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A)) {
            return ".png";
        }
        if (startsWith(h, 0, 'G', 'I', 'F', '8')) {
            return ".gif";
        }
        if (startsWith(h, 0, 'R', 'I', 'F', 'F') && startsWith(h, 8, 'W', 'E', 'B', 'P')) {
            return ".webp";
        }
        if (startsWith(h, 4, 'f', 't', 'y', 'p', 'a', 'v', 'i')) {
            return ".avif";
        }
        return null;
    }

    private static boolean startsWith(byte[] h, int offset, int... sig) {
        if (h.length < offset + sig.length) {
            return false;
        }
        byte[] slice = Arrays.copyOfRange(h, offset, offset + sig.length);
        for (int i = 0; i < sig.length; i++) {
            if ((slice[i] & 0xFF) != sig[i]) {
                return false;
            }
        }
        return true;
    }
}
