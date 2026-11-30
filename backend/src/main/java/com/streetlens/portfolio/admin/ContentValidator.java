package com.streetlens.portfolio.admin;

import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BiConsumer;
import java.util.regex.Pattern;

import com.streetlens.portfolio.common.LocalizedText;
import com.streetlens.portfolio.content.domain.BusinessCard;
import com.streetlens.portfolio.content.domain.EventProject;
import com.streetlens.portfolio.content.domain.Headings;
import com.streetlens.portfolio.content.domain.Photo;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.domain.Profile;
import com.streetlens.portfolio.content.domain.ServiceOffering;
import com.streetlens.portfolio.content.domain.Testimonial;

/**
 * Checks a content document before it is previewed or saved. Every visitor-facing string must
 * exist in both English and Vietnamese.
 *
 * <p>Errors are keyed by field path ({@code photos[2].title.vi}) with a short code the dashboard
 * translates: {@code required}, {@code duplicate}, {@code invalid}, {@code unknownCategory},
 * {@code outOfRange}, {@code contactRequired}.
 */
final class ContentValidator {

    static final Pattern CATEGORY_KEY = Pattern.compile("[a-z0-9][a-z0-9-]{0,39}");
    /** Images: absolute http(s) URLs or same-origin paths such as {@code /uploads/x.jpg}. */
    private static final Pattern IMAGE_URL = Pattern.compile("^(https?://\\S+|/(?!/)\\S*)$");
    /** Links: only schemes that cannot run script when clicked. */
    private static final Pattern LINK_URL = Pattern.compile("^(https?://|mailto:|tel:)\\S+$");
    private static final Pattern WEB_URL = Pattern.compile("^https?://\\S+$");
    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    /** Digits with the usual separators, optionally starting with +. */
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9 ().-]{6,24}$");

    private final Map<String, String> errors = new LinkedHashMap<>();

    private ContentValidator() {}

    static Map<String, String> validate(PortfolioContent content) {
        ContentValidator v = new ContentValidator();
        if (content == null) {
            v.error("content", "required");
            return v.errors;
        }
        v.profile(content.profile());
        Set<String> categoryKeys = v.categories(content.categories());
        v.photos(content.photos(), categoryKeys);
        v.events(content.events());
        v.services(content.services());
        v.testimonials(content.testimonials());
        v.card(content.card());
        v.headings(content.headings());
        return v.errors;
    }

    private void profile(Profile p) {
        if (p == null) {
            error("profile", "required");
            return;
        }
        text("profile.name", p.name());
        localized("profile.role", p.role());
        localized("profile.tagline", p.tagline());
        localized("profile.bio", p.bio());
        localized("profile.location", p.location());
        image("profile.avatarUrl", p.avatarUrl());
        image("profile.heroImageUrl", p.heroImageUrl());
        text("profile.email", p.email());
        each("profile.socials", p.socials(), (path, s) -> {
            text(path + ".label", s.label());
            link(path + ".url", s.url());
        });
        each("profile.stats", p.stats(), (path, s) -> {
            if (s.value() < 0) {
                error(path + ".value", "outOfRange");
            }
            localized(path + ".label", s.label());
        });
    }

    private Set<String> categories(List<PhotoCategory> categories) {
        Set<String> keys = new HashSet<>();
        each("categories", categories, (path, c) -> {
            if (blank(c.key())) {
                error(path + ".key", "required");
            } else if (!CATEGORY_KEY.matcher(c.key()).matches() || c.key().equals("all")) {
                error(path + ".key", "invalid");
            } else if (!keys.add(c.key())) {
                error(path + ".key", "duplicate");
            }
            localized(path + ".label", c.label());
        });
        return keys;
    }

    private void photos(List<Photo> photos, Set<String> categoryKeys) {
        Set<String> ids = new HashSet<>();
        each("photos", photos, (path, p) -> {
            id(path, p.id(), ids);
            image(path + ".imageUrl", p.imageUrl());
            if (blank(p.category())) {
                error(path + ".category", "required");
            } else if (!categoryKeys.contains(p.category())) {
                error(path + ".category", "unknownCategory");
            }
            localized(path + ".title", p.title());
            localized(path + ".location", p.location());
            if (p.year() < 1900 || p.year() > 2100) {
                error(path + ".year", "outOfRange");
            }
            if (p.orientation() == null) {
                error(path + ".orientation", "required");
            }
        });
    }

    private void events(List<EventProject> events) {
        Set<String> ids = new HashSet<>();
        each("events", events, (path, e) -> {
            id(path, e.id(), ids);
            text(path + ".year", e.year());
            localized(path + ".title", e.title());
            localized(path + ".client", e.client());
            localized(path + ".role", e.role());
            localized(path + ".summary", e.summary());
            each(path + ".highlights", e.highlights(), this::localized);
            image(path + ".coverUrl", e.coverUrl());
        });
    }

    private void services(List<ServiceOffering> services) {
        Set<String> ids = new HashSet<>();
        each("services", services, (path, s) -> {
            id(path, s.id(), ids);
            text(path + ".icon", s.icon());
            localized(path + ".title", s.title());
            localized(path + ".description", s.description());
        });
    }

    private void testimonials(List<Testimonial> testimonials) {
        each("testimonials", testimonials, (path, t) -> {
            text(path + ".author", t.author());
            localized(path + ".company", t.company());
            localized(path + ".quote", t.quote());
        });
    }

    /** Optional; once created it needs a name, a bilingual title and a way to be reached. */
    private void card(BusinessCard c) {
        if (c == null) {
            return;
        }
        text("card.fullName", c.fullName());
        localized("card.title", c.title());
        if (blank(c.phone()) && blank(c.email())) {
            error("card.phone", "contactRequired");
            error("card.email", "contactRequired");
        }
        if (!blank(c.phone()) && !PHONE.matcher(c.phone().trim()).matches()) {
            error("card.phone", "invalid");
        }
        if (!blank(c.email()) && !EMAIL.matcher(c.email().trim()).matches()) {
            error("card.email", "invalid");
        }
        if (!blank(c.website()) && !WEB_URL.matcher(c.website().trim()).matches()) {
            error("card.website", "invalid");
        }
        LocalizedText address = c.address();
        if (address != null && !(blank(address.en()) && blank(address.vi()))) {
            localized("card.address", address);
        }
        if (!blank(c.signatureUrl())) {
            image("card.signatureUrl", c.signatureUrl());
        }
        if (!blank(c.frontBackgroundUrl())) {
            image("card.frontBackgroundUrl", c.frontBackgroundUrl());
        }
        if (!blank(c.backBackgroundUrl())) {
            image("card.backBackgroundUrl", c.backBackgroundUrl());
        }
        Integer overlay = c.backgroundOverlay();
        if (overlay != null && (overlay < 0 || overlay > BusinessCard.MAX_OVERLAY)) {
            error("card.backgroundOverlay", "outOfRange");
        }
    }

    /** Optional overrides: only known headings, each in both languages. */
    private void headings(Map<String, Map<String, LocalizedText>> headings) {
        if (headings == null) {
            return;
        }
        headings.forEach((section, fields) -> {
            if (!Headings.SCHEMA.containsKey(section)) {
                error("headings." + section, "invalid");
                return;
            }
            if (fields == null) {
                return;
            }
            fields.forEach((field, text) -> {
                String path = "headings." + section + "." + field;
                if (!Headings.isField(section, field)) {
                    error(path, "invalid");
                } else {
                    localized(path, text);
                }
            });
        });
    }

    // ---- helpers ----

    private <T> void each(String path, List<T> items, BiConsumer<String, T> check) {
        if (items == null) {
            error(path, "required");
            return;
        }
        for (int i = 0; i < items.size(); i++) {
            String itemPath = path + "[" + i + "]";
            if (items.get(i) == null) {
                error(itemPath, "required");
            } else {
                check.accept(itemPath, items.get(i));
            }
        }
    }

    private void id(String path, String id, Set<String> seen) {
        if (blank(id)) {
            error(path + ".id", "required");
        } else if (!seen.add(id)) {
            error(path + ".id", "duplicate");
        }
    }

    private void localized(String path, LocalizedText t) {
        text(path + ".en", t == null ? null : t.en());
        text(path + ".vi", t == null ? null : t.vi());
    }

    private void text(String path, String value) {
        if (blank(value)) {
            error(path, "required");
        }
    }

    private void image(String path, String url) {
        if (blank(url)) {
            error(path, "required");
        } else if (!IMAGE_URL.matcher(url.trim()).matches()) {
            error(path, "invalid");
        }
    }

    private void link(String path, String url) {
        if (blank(url)) {
            error(path, "required");
        } else if (!LINK_URL.matcher(url.trim()).matches()) {
            error(path, "invalid");
        }
    }

    private void error(String path, String code) {
        errors.putIfAbsent(path, code);
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }
}
