package com.streetlens.portfolio.content;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.content.dto.CategoryDto;
import com.streetlens.portfolio.content.dto.EventProjectDto;
import com.streetlens.portfolio.content.dto.LandingDto;
import com.streetlens.portfolio.content.dto.PhotoDto;
import com.streetlens.portfolio.content.dto.ProfileDto;
import com.streetlens.portfolio.content.dto.ServiceDto;

/**
 * Public, read-only content API consumed by the React SPA (editing lives in {@code admin/}).
 *
 * <p>Every endpoint accepts {@code ?lang=en|vi}; when absent the {@code Accept-Language} header is
 * used, and English is the final fallback.
 */
@RestController
@RequestMapping("/api/v1")
public class ContentController {

    private final ContentService service;

    public ContentController(ContentService service) {
        this.service = service;
    }

    /** BFF aggregate endpoint: one call renders the whole landing page. */
    @GetMapping("/landing")
    public LandingDto landing(
            @RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.landing(resolve(lang, acceptLanguage));
    }

    @GetMapping("/profile")
    public ProfileDto profile(@RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.profile(resolve(lang, acceptLanguage));
    }

    @GetMapping("/photos")
    public List<PhotoDto> photos(@RequestParam(required = false) String lang,
            @RequestParam(required = false) String category,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.photos(resolve(lang, acceptLanguage), category);
    }

    @GetMapping("/photos/{id}")
    public PhotoDto photo(@PathVariable String id, @RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.photo(resolve(lang, acceptLanguage), id);
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories(@RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.categories(resolve(lang, acceptLanguage));
    }

    @GetMapping("/events")
    public List<EventProjectDto> events(@RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.events(resolve(lang, acceptLanguage));
    }

    @GetMapping("/services")
    public List<ServiceDto> services(@RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        return service.services(resolve(lang, acceptLanguage));
    }

    private static Lang resolve(String lang, String acceptLanguage) {
        return Lang.resolve(lang, acceptLanguage);
    }
}
