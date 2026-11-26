package com.streetlens.portfolio.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.common.ResourceNotFoundException;
import com.streetlens.portfolio.content.dto.LandingDto;

class ContentServiceTest {

    private final ContentService service = new ContentService(new ContentRepository());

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
}
