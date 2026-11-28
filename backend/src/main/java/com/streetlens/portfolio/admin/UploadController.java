package com.streetlens.portfolio.admin;

import java.time.Duration;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/** Public serving of dashboard uploads stored in the database. */
@RestController
public class UploadController {

    private final UploadService uploads;

    public UploadController(UploadService uploads) {
        this.uploads = uploads;
    }

    @GetMapping(UploadService.URL_PREFIX + "{name:.+}")
    public ResponseEntity<byte[]> image(@PathVariable String name) {
        return uploads.find(name)
                .map(img -> ResponseEntity.ok()
                        // Upload names are random UUIDs and never reused, so they can be cached forever.
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                        .header("X-Content-Type-Options", "nosniff")
                        .contentType(MediaType.parseMediaType(img.contentType()))
                        .body(img.data()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
