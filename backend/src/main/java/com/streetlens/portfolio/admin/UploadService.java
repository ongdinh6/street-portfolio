package com.streetlens.portfolio.admin;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.streetlens.portfolio.common.PortfolioProperties;
import com.streetlens.portfolio.common.ValidationException;

/**
 * Stores dashboard image uploads under {@code <data-dir>/uploads} with random names; they are served
 * at {@code /uploads/<name>}. The file type is decided from the file's own bytes, not the
 * client-supplied content type, and only raster images are accepted (no SVG, which can carry script).
 */
@Service
public class UploadService {

    public static final String URL_PREFIX = "/uploads/";

    private final Path dir;

    public UploadService(PortfolioProperties properties) {
        this.dir = uploadsDir(properties);
    }

    public static Path uploadsDir(PortfolioProperties properties) {
        return properties.dataDir().resolve("uploads").toAbsolutePath().normalize();
    }

    /** @return the public URL of the stored image */
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ValidationException(Map.of("file", "required"));
        }
        try {
            String ext;
            try (InputStream in = file.getInputStream()) {
                ext = detectExtension(in.readNBytes(16));
            }
            if (ext == null) {
                throw new ValidationException(Map.of("file", "unsupportedType"));
            }
            Files.createDirectories(dir);
            String name = UUID.randomUUID() + ext;
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, dir.resolve(name));
            }
            return URL_PREFIX + name;
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot store upload", e);
        }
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
