package com.streetlens.portfolio.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.SimpleDriverDataSource;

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

    private JdbcClient jdbc;
    private ContentRepository repository;
    private ContentService service;

    @BeforeEach
    void setUp() {
        var dataSource = new SimpleDriverDataSource(new org.h2.Driver(),
                "jdbc:h2:mem:" + UUID.randomUUID() + ";MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1");
        Flyway.configure().dataSource(dataSource).load().migrate();
        jdbc = JdbcClient.create(dataSource);
        repository = newRepository();
        service = new ContentService(repository);
    }

    /** A fresh repository on the same database, i.e. what an application restart sees. */
    private ContentRepository newRepository() {
        return new ContentRepository(jdbc, JsonMapper.builder().build(), new PortfolioProperties(dataDir, null));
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

        ContentRepository restarted = newRepository();
        assertThat(restarted.snapshot()).isEqualTo(saved);
        assertThat(new ContentService(restarted).categories(Lang.VI)).extracting(c -> c.label()).contains("Phim");
    }

    @Test
    void legacyContentFileIsImportedOnce() throws Exception {
        JsonMapper mapper = JsonMapper.builder().build();
        StoredContent legacy = new StoredContent(7, java.time.Instant.parse("2026-01-02T03:04:05Z"),
                withExtraCategory(DefaultContent.create()));
        Files.writeString(dataDir.resolve("content.json"), mapper.writeValueAsString(legacy));

        ContentRepository imported = newRepository();
        assertThat(imported.snapshot()).isEqualTo(legacy);

        imported.save(imported.content(), 7);
        assertThat(newRepository().snapshot().version()).isEqualTo(8);
    }

    @Test
    void oldRevisionsArePruned() {
        for (long v = 0; v < ContentRepository.KEEP_REVISIONS + 5; v++) {
            repository.save(repository.content(), v);
        }
        long rows = jdbc.sql("SELECT COUNT(*) FROM content_revision").query(Long.class).single();
        assertThat(rows).isEqualTo(ContentRepository.KEEP_REVISIONS);
    }

    @Test
    void concurrentSaveFromAnotherInstanceIsAConflict() {
        ContentRepository other = newRepository();
        other.save(other.content(), 0);
        assertThatThrownBy(() -> repository.save(repository.content(), 0)).isInstanceOf(ConflictException.class);
    }

    @Test
    void staleSaveIsRejected() {
        repository.save(repository.content(), 0);
        assertThatThrownBy(() -> repository.save(repository.content(), 0)).isInstanceOf(ConflictException.class);
    }

    private static PortfolioContent withExtraCategory(PortfolioContent c) {
        var categories = new java.util.ArrayList<>(c.categories());
        categories.add(new PhotoCategory("film", LocalizedText.of("Film", "Phim")));
        return new PortfolioContent(c.profile(), categories, c.photos(), c.events(), c.services(), c.testimonials(), c.card(), c.headings());
    }
}
