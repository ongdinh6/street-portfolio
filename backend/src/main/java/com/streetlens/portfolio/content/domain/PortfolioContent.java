package com.streetlens.portfolio.content.domain;

import java.util.List;
import java.util.Map;

import com.streetlens.portfolio.common.LocalizedText;

/**
 * The whole bilingual portfolio as one editable document. This is what {@code data/content.json}
 * stores and what the admin dashboard reads, previews and saves. {@code card} is optional and only
 * used by the dashboard (it is never part of the public landing data). {@code headings} overrides
 * the built-in landing headings (see {@link Headings}); it may be {@code null} or partial.
 */
public record PortfolioContent(
        Profile profile,
        List<PhotoCategory> categories,
        List<Photo> photos,
        List<EventProject> events,
        List<ServiceOffering> services,
        List<Testimonial> testimonials,
        BusinessCard card,
        Map<String, Map<String, LocalizedText>> headings) {}
