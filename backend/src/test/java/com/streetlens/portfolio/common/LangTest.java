package com.streetlens.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LangTest {

    @Test
    void parsesVietnameseVariants() {
        assertThat(Lang.from("vi")).isEqualTo(Lang.VI);
        assertThat(Lang.from("VI-vn")).isEqualTo(Lang.VI);
        assertThat(Lang.from("vi-VN,vi;q=0.9,en;q=0.8")).isEqualTo(Lang.VI);
    }

    @Test
    void fallsBackToEnglish() {
        assertThat(Lang.from(null)).isEqualTo(Lang.EN);
        assertThat(Lang.from("")).isEqualTo(Lang.EN);
        assertThat(Lang.from("fr")).isEqualTo(Lang.EN);
        assertThat(Lang.from("en-US")).isEqualTo(Lang.EN);
    }
}
