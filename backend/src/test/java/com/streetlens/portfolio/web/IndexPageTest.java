package com.streetlens.portfolio.web;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/** Uses the stub {@code src/test/resources/static/index.html} in place of the built SPA. */
@SpringBootTest
class IndexPageTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void rootCarriesProfileMetaForLinkPreviews() throws Exception {
        mvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-cache"))
                .andExpect(content().string(containsString("<title>Lâm Khoa — Street Photographer")))
                .andExpect(content().string(containsString("property=\"og:image\" content=\"https://picsum.photos/seed/saigon-hero-alley")))
                .andExpect(content().string(containsString("property=\"og:url\" content=\"http://localhost/\"")))
                .andExpect(content().string(not(containsString("Static fallback description"))));
    }

    @Test
    void languageFollowsTheLangParameter() throws Exception {
        mvc.perform(get("/").param("lang", "vi"))
                .andExpect(content().string(containsString("<html lang=\"vi\"")))
                .andExpect(content().string(containsString("Nhiếp ảnh gia đường phố")));
    }

    @Test
    void clientRoutesGetTheSamePageButApiAndUploadsDoNot() throws Exception {
        mvc.perform(get("/admin")).andExpect(status().isOk()).andExpect(content().string(containsString("og:title")));
        mvc.perform(get("/api/v1/landing")).andExpect(content().string(not(containsString("<html"))));
        mvc.perform(get("/uploads/missing.png")).andExpect(status().isNotFound());
    }
}
