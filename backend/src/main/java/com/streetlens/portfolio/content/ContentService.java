package com.streetlens.portfolio.content;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.common.LocalizedText;
import com.streetlens.portfolio.common.ResourceNotFoundException;
import com.streetlens.portfolio.content.domain.EventProject;
import com.streetlens.portfolio.content.domain.Headings;
import com.streetlens.portfolio.content.domain.Photo;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.domain.Profile;
import com.streetlens.portfolio.content.dto.CategoryDto;
import com.streetlens.portfolio.content.dto.EventProjectDto;
import com.streetlens.portfolio.content.dto.LandingDto;
import com.streetlens.portfolio.content.dto.PhotoDto;
import com.streetlens.portfolio.content.dto.ProfileDto;
import com.streetlens.portfolio.content.dto.ServiceDto;
import com.streetlens.portfolio.content.dto.TestimonialDto;

/** Resolves bilingual domain content into view-ready DTOs for a single language. */
@Service
public class ContentService {

    private final ContentRepository repository;

    public ContentService(ContentRepository repository) {
        this.repository = repository;
    }

    public LandingDto landing(Lang lang) {
        return landing(lang, repository.content());
    }

    /** Resolves any content document, saved or not (the admin preview uses this with a draft). */
    public LandingDto landing(Lang lang, PortfolioContent content) {
        return new LandingDto(
                lang.name().toLowerCase(),
                toDto(content.profile(), lang),
                categories(lang, content),
                photos(lang, content, null),
                events(lang, content),
                services(lang, content),
                testimonials(lang, content),
                headings(lang, content));
    }

    public ProfileDto profile(Lang lang) {
        return toDto(repository.profile(), lang);
    }

    /**
     * @param category optional category key (case-insensitive); {@code null}, blank or "all" returns every photo
     */
    public List<PhotoDto> photos(Lang lang, String category) {
        return photos(lang, repository.content(), category);
    }

    public PhotoDto photo(Lang lang, String id) {
        PortfolioContent content = repository.content();
        Map<String, PhotoCategory> byKey = categoriesByKey(content);
        return content.photos().stream()
                .filter(p -> p.id().equals(id))
                .findFirst()
                .map(p -> toDto(p, lang, byKey))
                .orElseThrow(() -> new ResourceNotFoundException("Photo '" + id + "' not found"));
    }

    public List<CategoryDto> categories(Lang lang) {
        return categories(lang, repository.content());
    }

    public List<EventProjectDto> events(Lang lang) {
        return events(lang, repository.content());
    }

    public List<ServiceDto> services(Lang lang) {
        return services(lang, repository.content());
    }

    public List<TestimonialDto> testimonials(Lang lang) {
        return testimonials(lang, repository.content());
    }

    private static final Map<String, Map<String, LocalizedText>> DEFAULT_HEADINGS = DefaultContent.headings();

    /** Every heading in {@link Headings#SCHEMA}: the saved text when present, else the default. */
    private static Map<String, Map<String, String>> headings(Lang lang, PortfolioContent content) {
        Map<String, Map<String, LocalizedText>> saved = content.headings() == null ? Map.of() : content.headings();
        Map<String, Map<String, String>> out = new LinkedHashMap<>();
        Headings.SCHEMA.forEach((section, fields) -> {
            Map<String, LocalizedText> savedSection = saved.get(section);
            Map<String, String> resolved = new LinkedHashMap<>();
            for (String field : fields) {
                LocalizedText text = savedSection == null ? null : savedSection.get(field);
                String value = text == null ? null : text.resolve(lang);
                if (value == null || value.isBlank()) {
                    value = DEFAULT_HEADINGS.get(section).get(field).resolve(lang);
                }
                resolved.put(field, value);
            }
            out.put(section, resolved);
        });
        return out;
    }

    private static List<PhotoDto> photos(Lang lang, PortfolioContent content, String category) {
        String filter = parseCategory(content, category);
        Map<String, PhotoCategory> byKey = categoriesByKey(content);
        return content.photos().stream()
                .filter(p -> filter == null || p.category().equals(filter))
                .map(p -> toDto(p, lang, byKey))
                .toList();
    }

    private static List<CategoryDto> categories(Lang lang, PortfolioContent content) {
        Map<String, Long> counts = content.photos().stream()
                .collect(Collectors.groupingBy(Photo::category, Collectors.counting()));
        return content.categories().stream()
                .map(c -> new CategoryDto(c.key(), c.label().resolve(lang), counts.getOrDefault(c.key(), 0L)))
                .toList();
    }

    private static List<EventProjectDto> events(Lang lang, PortfolioContent content) {
        return content.events().stream().map(e -> toDto(e, lang)).toList();
    }

    private static List<ServiceDto> services(Lang lang, PortfolioContent content) {
        return content.services().stream()
                .map(s -> new ServiceDto(s.id(), s.icon(), s.title().resolve(lang), s.description().resolve(lang)))
                .toList();
    }

    private static List<TestimonialDto> testimonials(Lang lang, PortfolioContent content) {
        return content.testimonials().stream()
                .map(t -> new TestimonialDto(t.author(), t.company().resolve(lang), t.quote().resolve(lang)))
                .toList();
    }

    private static ProfileDto toDto(Profile p, Lang lang) {
        return new ProfileDto(
                p.name(),
                p.role().resolve(lang),
                p.tagline().resolve(lang),
                p.bio().resolve(lang),
                p.location().resolve(lang),
                p.avatarUrl(),
                p.heroImageUrl(),
                p.email(),
                p.phone(),
                p.socials().stream().map(s -> new ProfileDto.SocialLinkDto(s.label(), s.url())).toList(),
                p.stats().stream()
                        .map(s -> new ProfileDto.StatDto(s.value(), s.suffix(), s.label().resolve(lang)))
                        .toList());
    }

    private static PhotoDto toDto(Photo p, Lang lang, Map<String, PhotoCategory> categories) {
        PhotoCategory category = categories.get(p.category());
        return new PhotoDto(
                p.id(),
                p.imageUrl(),
                p.category(),
                category != null ? category.label().resolve(lang) : p.category(),
                p.title().resolve(lang),
                p.location().resolve(lang),
                p.year(),
                p.camera(),
                p.orientation().name().toLowerCase());
    }

    private static EventProjectDto toDto(EventProject e, Lang lang) {
        Function<LocalizedText, String> r = t -> t.resolve(lang);
        return new EventProjectDto(
                e.id(),
                e.year(),
                r.apply(e.title()),
                r.apply(e.client()),
                r.apply(e.role()),
                r.apply(e.summary()),
                e.highlights().stream().map(r).toList(),
                e.coverUrl());
    }

    private static Map<String, PhotoCategory> categoriesByKey(PortfolioContent content) {
        return content.categories().stream().collect(Collectors.toMap(PhotoCategory::key, c -> c, (a, b) -> a));
    }

    /** @return the matching category key, or {@code null} for "all photos" */
    private static String parseCategory(PortfolioContent content, String raw) {
        if (raw == null || raw.isBlank() || raw.equalsIgnoreCase("all")) {
            return null;
        }
        return content.categories().stream()
                .map(PhotoCategory::key)
                .filter(k -> k.equalsIgnoreCase(raw.trim()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Unknown category '" + raw + "'"));
    }
}
