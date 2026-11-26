package com.streetlens.portfolio.content;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.common.LocalizedText;
import com.streetlens.portfolio.common.ResourceNotFoundException;
import com.streetlens.portfolio.content.domain.EventProject;
import com.streetlens.portfolio.content.domain.Photo;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.Profile;
import com.streetlens.portfolio.content.domain.ServiceOffering;
import com.streetlens.portfolio.content.domain.Testimonial;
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
        return new LandingDto(
                lang.name().toLowerCase(),
                profile(lang),
                categories(lang),
                photos(lang, null),
                events(lang),
                services(lang),
                testimonials(lang));
    }

    public ProfileDto profile(Lang lang) {
        Profile p = repository.profile();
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

    /**
     * @param category optional category key (case-insensitive); {@code null}, blank or "all" returns every photo
     */
    public List<PhotoDto> photos(Lang lang, String category) {
        PhotoCategory filter = parseCategory(category);
        return repository.photos().stream()
                .filter(p -> filter == null || p.category() == filter)
                .map(p -> toDto(p, lang))
                .toList();
    }

    public PhotoDto photo(Lang lang, String id) {
        return repository.photoById(id)
                .map(p -> toDto(p, lang))
                .orElseThrow(() -> new ResourceNotFoundException("Photo '" + id + "' not found"));
    }

    public List<CategoryDto> categories(Lang lang) {
        Map<PhotoCategory, Long> counts = repository.photos().stream()
                .collect(Collectors.groupingBy(Photo::category, Collectors.counting()));
        return Arrays.stream(PhotoCategory.values())
                .map(c -> new CategoryDto(key(c), c.label().resolve(lang), counts.getOrDefault(c, 0L)))
                .toList();
    }

    public List<EventProjectDto> events(Lang lang) {
        return repository.events().stream().map(e -> toDto(e, lang)).toList();
    }

    public List<ServiceDto> services(Lang lang) {
        return repository.services().stream()
                .map((ServiceOffering s) -> new ServiceDto(s.id(), s.icon(), s.title().resolve(lang), s.description().resolve(lang)))
                .toList();
    }

    public List<TestimonialDto> testimonials(Lang lang) {
        return repository.testimonials().stream()
                .map((Testimonial t) -> new TestimonialDto(t.author(), t.company().resolve(lang), t.quote().resolve(lang)))
                .toList();
    }

    private static PhotoDto toDto(Photo p, Lang lang) {
        return new PhotoDto(
                p.id(),
                p.imageUrl(),
                key(p.category()),
                p.category().label().resolve(lang),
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

    private static String key(PhotoCategory c) {
        return c.name().toLowerCase();
    }

    private static PhotoCategory parseCategory(String raw) {
        if (raw == null || raw.isBlank() || raw.equalsIgnoreCase("all")) {
            return null;
        }
        return Arrays.stream(PhotoCategory.values())
                .filter(c -> c.name().equalsIgnoreCase(raw.trim()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Unknown category '" + raw + "'"));
    }
}
