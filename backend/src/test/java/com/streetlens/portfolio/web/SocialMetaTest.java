package com.streetlens.portfolio.web;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.content.dto.ProfileDto;

class SocialMetaTest {

    private static final String TEMPLATE = """
            <!doctype html>
            <html lang="en">
              <head>
                <meta name="description" content="old" />
                <title>Old title</title>
              </head>
              <body></body>
            </html>
            """;

    private static ProfileDto profile(String name, String heroUrl, String bio) {
        return new ProfileDto(name, "Nhiếp ảnh gia", "Khẩu hiệu", bio, "Sài Gòn", "/a.jpg", heroUrl,
                "a@b.c", "", List.of(), List.of());
    }

    @Test
    void injectsTitleOpenGraphAndAbsoluteHeroImage() {
        String html = SocialMeta.render(TEMPLATE, profile("Quốc Bảo", "/uploads/hero.jpg", "Tiểu sử ngắn."),
                Lang.VI, "https://vquocbao.photo", "https://vquocbao.photo/?lang=vi");

        assertThat(html)
                .contains("<html lang=\"vi\"")
                .contains("<title>Quốc Bảo — Nhiếp ảnh gia</title>")
                .contains("<meta property=\"og:title\" content=\"Quốc Bảo — Nhiếp ảnh gia\" />")
                .contains("<meta property=\"og:image\" content=\"https://vquocbao.photo/uploads/hero.jpg\" />")
                .contains("<meta property=\"og:locale\" content=\"vi_VN\" />")
                .contains("<meta name=\"twitter:card\" content=\"summary_large_image\" />")
                .contains("<meta name=\"description\" content=\"Tiểu sử ngắn.\" />")
                .doesNotContain("Old title")
                .doesNotContain("content=\"old\"");
        assertThat(html.indexOf("og:title")).isLessThan(html.indexOf("</head>"));
    }

    @Test
    void escapesHtmlInContent() {
        String html = SocialMeta.render(TEMPLATE, profile("A \"B\" <script>", "https://cdn/x.jpg", "x & y"),
                Lang.EN, "http://localhost", "http://localhost/");
        assertThat(html)
                .doesNotContain("<script>")
                .contains("A &quot;B&quot; &lt;script&gt;")
                .contains("content=\"x &amp; y\"")
                .contains("content=\"https://cdn/x.jpg\"");
    }

    @Test
    void longBioIsShortenedOnAWordBoundary() {
        String bio = "word ".repeat(100);
        String shortened = SocialMeta.shorten(bio, 200);
        assertThat(shortened).hasSizeLessThanOrEqualTo(200).endsWith("word…");
    }
}
