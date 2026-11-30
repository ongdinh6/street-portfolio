package com.streetlens.portfolio.content.dto;

import java.util.List;
import java.util.Map;

/**
 * Backend-for-frontend aggregate: everything the landing page needs in a single round trip,
 * already resolved to the requested language. {@code headings} is {@code section → field → text}
 * with every editable heading filled in (saved value, else the built-in default).
 */
public record LandingDto(
        String lang,
        ProfileDto profile,
        List<CategoryDto> categories,
        List<PhotoDto> photos,
        List<EventProjectDto> events,
        List<ServiceDto> services,
        List<TestimonialDto> testimonials,
        Map<String, Map<String, String>> headings) {}
