package com.streetlens.portfolio.content.domain;

import java.util.List;

/**
 * The whole bilingual portfolio as one editable document. This is what {@code data/content.json}
 * stores and what the admin dashboard reads, previews and saves.
 */
public record PortfolioContent(
        Profile profile,
        List<PhotoCategory> categories,
        List<Photo> photos,
        List<EventProject> events,
        List<ServiceOffering> services,
        List<Testimonial> testimonials) {}
