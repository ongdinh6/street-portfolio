package com.streetlens.portfolio.content.dto;

import java.util.List;

/**
 * Backend-for-frontend aggregate: everything the landing page needs in a single round trip,
 * already resolved to the requested language.
 */
public record LandingDto(
        String lang,
        ProfileDto profile,
        List<CategoryDto> categories,
        List<PhotoDto> photos,
        List<EventProjectDto> events,
        List<ServiceDto> services,
        List<TestimonialDto> testimonials) {}
