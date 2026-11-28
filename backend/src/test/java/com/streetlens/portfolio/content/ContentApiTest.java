package com.streetlens.portfolio.content;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
class ContentApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void landingReturnsVietnameseWhenRequested() throws Exception {
        mvc.perform(get("/api/v1/landing").param("lang", "vi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lang").value("vi"))
                .andExpect(jsonPath("$.profile.name").value("Quốc Bảo"))
                .andExpect(jsonPath("$.profile.location").value(startsWith("TP. Hồ Chí Minh")));
    }

    @Test
    void acceptLanguageHeaderIsHonoured() throws Exception {
        mvc.perform(get("/api/v1/profile").header("Accept-Language", "vi-VN,vi;q=0.9"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.location").value(startsWith("TP.")));
    }

    @Test
    void photosCanBeFiltered() throws Exception {
        mvc.perform(get("/api/v1/photos").param("category", "event"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void unknownPhotoIs404Problem() throws Exception {
        mvc.perform(get("/api/v1/photos/zzz"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Not found"));
    }

    @Test
    void contactValidatesInput() throws Exception {
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"bad\",\"message\":\"hi\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.message").exists());
    }

    @Test
    void contactAcceptsValidEnquiry() throws Exception {
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Mai\",\"email\":\"mai@example.com\",\"projectType\":\"event\","
                                + "\"message\":\"We need coverage for a launch.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists());
    }
}
