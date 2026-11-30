package com.streetlens.portfolio.content.domain;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Landing-page headings editable from the dashboard: menu labels, the hero headline and each
 * section's eyebrow / title. Stored in {@link PortfolioContent#headings()} as
 * {@code section → field → LocalizedText}; any field left out falls back to the built-in default.
 * Section and field names match the frontend translation keys (e.g. {@code gallery.title}).
 */
public final class Headings {

    /** Every editable field, per section, in the order the dashboard shows them. */
    public static final Map<String, List<String>> SCHEMA = schema();

    private Headings() {}

    private static Map<String, List<String>> schema() {
        Map<String, List<String>> s = new LinkedHashMap<>();
        s.put("nav", List.of("about", "work", "journey", "services", "contact"));
        s.put("hero", List.of("eyebrow", "line1", "line2", "line3"));
        s.put("about", List.of("eyebrow", "title", "titleAccent"));
        s.put("gallery", List.of("eyebrow", "title"));
        s.put("journey", List.of("eyebrow", "title", "subtitle"));
        s.put("services", List.of("eyebrow", "title"));
        s.put("testimonials", List.of("eyebrow"));
        s.put("contact", List.of("eyebrow", "title", "titleAccent"));
        return java.util.Collections.unmodifiableMap(s);
    }

    public static boolean isField(String section, String field) {
        List<String> fields = SCHEMA.get(section);
        return fields != null && fields.contains(field);
    }
}
