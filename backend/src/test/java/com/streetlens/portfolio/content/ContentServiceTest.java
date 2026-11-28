package com.streetlens.portfolio.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import com.streetlens.portfolio.common.ConflictException;
import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.common.LocalizedText;
import com.streetlens.portfolio.common.PortfolioProperties;
import com.streetlens.portfolio.common.ResourceNotFoundException;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.dto.LandingDto;

import tools.jackson.databind.json.JsonMapper;

class ContentServiceTest {

    @TempDir
    Path dataDir;

    private ContentRepository repository;
    private ContentService service;

    @BeforeEach
    void setUp() {
        repository = newRepository();
        service = new ContentService(repository);
    }

    private ContentRepository newRepository() {
        return new ContentRepository(new PortfolioProperties(dataDir, null), JsonMapper.builder().build());
    }

    @Test
    void landingIsLocalized() {
        LandingDto en = service.landing(Lang.EN);
        LandingDto vi = service.landing(Lang.VI);

        assertThat(en.lang()).isEqualTo("en");
        assertThat(vi.lang()).isEqualTo("vi");
        assertThat(en.profile().name()).isEqualTo(vi.profile().name());
        assertThat(en.profile().tagline()).isNotEqualTo(vi.profile().tagline());
        assertThat(en.photos()).hasSameSizeAs(vi.photos()).isNotEmpty();
        assertThat(en.events()).isNotEmpty();
    }

    @Test
    void filtersPhotosByCategory() {
        assertThat(service.photos(Lang.EN, "night")).isNotEmpty().allMatch(p -> p.category().equals("night"));
        assertThat(service.photos(Lang.EN, "all")).hasSize(service.photos(Lang.EN, null).size());
    }

    @Test
    void categoryCountsMatchPhotos() {
        long total = service.categories(Lang.EN).stream().mapToLong(c -> c.count()).sum();
        assertThat(total).isEqualTo(service.photos(Lang.EN, null).size());
    }

    @Test
    void unknownCategoryOrPhotoIsNotFound() {
        assertThatThrownBy(() -> service.photos(Lang.EN, "food")).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.photo(Lang.EN, "nope")).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void savedContentSurvivesARestart() {
        PortfolioContent edited = withExtraCategory(repository.content());
        StoredContent saved = repository.save(edited, 0);

        assertThat(saved.version()).isEqualTo(1);
        assertThat(Files.exists(dataDir.resolve("content.json"))).isTrue();

        ContentService restarted = new ContentService(newRepository());
        assertThat(restarted.categories(Lang.VI)).extracting(c -> c.label()).contains("Phim");
    }

    @Test
    void staleSaveIsRejected() {
        repository.save(repository.content(), 0);
        assertThatThrownBy(() -> repository.save(repository.content(), 0)).isInstanceOf(ConflictException.class);
    }

    private static PortfolioContent withExtraCategory(PortfolioContent c) {
        var categories = new java.util.ArrayList<>(c.categories());
        categories.add(new PhotoCategory("film", LocalizedText.of("Film", "Phim")));
        return new PortfolioContent(c.profile(), categories, c.photos(), c.events(), c.services(), c.testimonials());
    }
}
