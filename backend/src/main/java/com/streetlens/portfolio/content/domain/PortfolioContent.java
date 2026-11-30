package com.streetlens.portfolio.content.domain;

import java.util.List;

/**
 * The whole bilingual portfolio as one editable document. This is what {@code data/content.json}
 * stores and what the admin dashboard reads, previews and saves. {@code card} is optional and only
 * used by the dashboard (it is never part of the public landing data).
 */
public record PortfolioContent(
        Profile profile,
        List<PhotoCategory> categories,
        List<Photo> photos,
        List<EventProject> events,
        List<ServiceOffering> services,
        List<Testimonial> testimonials,
        BusinessCard card) {}
