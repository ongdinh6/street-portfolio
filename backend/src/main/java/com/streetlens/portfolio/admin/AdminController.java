package com.streetlens.portfolio.admin;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.contact.ContactMessage;
import com.streetlens.portfolio.contact.ContactService;
import com.streetlens.portfolio.content.StoredContent;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.dto.LandingDto;

/**
 * Dashboard API. Every route requires {@code Authorization: Bearer <admin password>}
 * (see {@link AdminAuthInterceptor}).
 *
 * <p>Unlike the public API, this one exchanges the bilingual {@link PortfolioContent} document,
 * because editing needs both languages side by side.
 */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final ContentAdminService service;
    private final UploadService uploads;
    private final ContactService contact;

    public AdminController(ContentAdminService service, UploadService uploads, ContactService contact) {
        this.service = service;
        this.uploads = uploads;
        this.contact = contact;
    }

    /** Lets the dashboard check a password without loading anything. */
    @GetMapping("/session")
    public ResponseEntity<Void> session() {
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/content")
    public StoredContent content() {
        return service.current();
    }

    /** Resolves an unsaved draft into the same shape as {@code GET /landing}. */
    @PostMapping("/preview")
    public LandingDto preview(@RequestBody PortfolioContent draft,
            @RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.preview(draft, Lang.resolve(lang, acceptLanguage));
    }

    /** Saves the whole document; {@code version} must match the one that was loaded (else 409). */
    @PutMapping("/content")
    public StoredContent save(@RequestBody SaveContentRequest request) {
        return service.save(request.content(), request.version());
    }

    @PostMapping(path = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResponse> upload(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(new UploadResponse(uploads.store(file)));
    }

    /** Contact-form enquiries, newest first ({@code limit} ≤ {@value ContactService#MAX_PAGE}). */
    @GetMapping("/messages")
    public List<ContactMessage> messages(@RequestParam(defaultValue = "50") int limit) {
        return contact.inbox(limit);
    }

    public record SaveContentRequest(long version, PortfolioContent content) {}

    public record UploadResponse(String url) {}
}
