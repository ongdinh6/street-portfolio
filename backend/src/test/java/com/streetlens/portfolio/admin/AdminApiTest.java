package com.streetlens.portfolio.admin;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Path;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

@SpringBootTest
class AdminApiTest {

    private static final String AUTH = "Bearer test-secret";

    @TempDir
    static Path dataDir;

    @DynamicPropertySource
    static void dataDir(DynamicPropertyRegistry registry) {
        registry.add("portfolio.data-dir", () -> dataDir.toString());
    }

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private JsonMapper mapper;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private JsonNode loadStored() throws Exception {
        String body = mvc.perform(get("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body);
    }

    private String saveBody(JsonNode stored, ObjectNode content) {
        ObjectNode body = mapper.createObjectNode();
        body.put("version", stored.get("version").asLong());
        body.set("content", content);
        return mapper.writeValueAsString(body);
    }

    @Test
    void adminRoutesRequireThePassword() throws Exception {
        mvc.perform(get("/api/v1/admin/content"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, "Bearer"))
                .andExpect(jsonPath("$.title").value("Unauthorized"));
        mvc.perform(get("/api/v1/admin/session").header(HttpHeaders.AUTHORIZATION, "Bearer wrong"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/admin/session").header(HttpHeaders.AUTHORIZATION, AUTH))
                .andExpect(status().isNoContent());
    }

    @Test
    void previewRendersDraftWithoutSaving() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode draft = (ObjectNode) stored.get("content").deepCopy();
        ((ObjectNode) draft.at("/profile/tagline")).put("vi", "Bản nháp chưa lưu");
        String publicTagline = stored.at("/content/profile/tagline/vi").asString();

        mvc.perform(post("/api/v1/admin/preview").param("lang", "vi").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(draft)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lang").value("vi"))
                .andExpect(jsonPath("$.profile.tagline").value("Bản nháp chưa lưu"));

        mvc.perform(get("/api/v1/landing").param("lang", "vi"))
                .andExpect(jsonPath("$.profile.tagline").value(publicTagline));
    }

    @Test
    void saveIsVisibleOnThePublicApi() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ObjectNode category = content.withArray("categories").addObject();
        category.put("key", "film");
        category.putObject("label").put("en", "Film").put("vi", "Phim");
        ((ObjectNode) content.at("/photos/0")).put("category", "film");

        mvc.perform(put("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(saveBody(stored, content)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(stored.get("version").asLong() + 1))
                .andExpect(jsonPath("$.updatedAt").exists());

        mvc.perform(get("/api/v1/photos").param("category", "film").param("lang", "vi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].categoryLabel").value("Phim"));
    }

    @Test
    void staleVersionIsAConflict() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content");
        ObjectNode body = mapper.createObjectNode();
        body.put("version", stored.get("version").asLong() + 42);
        body.set("content", content);

        mvc.perform(put("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Conflict"));
    }

    @Test
    void invalidContentListsFieldErrors() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ((ObjectNode) content.at("/photos/1/title")).put("vi", " ");
        ((ObjectNode) content.at("/photos/2")).put("category", "nope");
        ((ObjectNode) content.at("/profile/socials/0")).put("url", "javascript:alert(1)");

        mvc.perform(put("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(saveBody(stored, content)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors['photos[1].title.vi']").value("required"))
                .andExpect(jsonPath("$.errors['photos[2].category']").value("unknownCategory"))
                .andExpect(jsonPath("$.errors['profile.socials[0].url']").value("invalid"));
    }

    @Test
    void businessCardIsSavedButNeverPublic() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ObjectNode card = (ObjectNode) content.get("card");
        card.put("website", "https://example.com");
        card.put("signatureUrl", "/uploads/signature.png");
        card.put("frontBackgroundUrl", "/uploads/front.jpg");
        card.put("backgroundOverlay", 40);

        mvc.perform(put("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(saveBody(stored, content)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.card.website").value("https://example.com"))
                .andExpect(jsonPath("$.content.card.signatureUrl").value("/uploads/signature.png"))
                .andExpect(jsonPath("$.content.card.frontBackgroundUrl").value("/uploads/front.jpg"))
                .andExpect(jsonPath("$.content.card.backgroundOverlay").value(40));

        mvc.perform(get("/api/v1/landing").param("lang", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.card").doesNotExist());
    }

    @Test
    void invalidBusinessCardListsFieldErrors() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ObjectNode card = content.putObject("card");
        card.put("fullName", " ");
        card.putObject("title").put("en", "Photographer").put("vi", "Nhiếp ảnh gia");
        card.put("phone", "");
        card.put("email", "");
        card.put("website", "javascript:alert(1)");
        card.putObject("address").put("en", "Saigon").put("vi", "");
        card.put("backBackgroundUrl", "javascript:alert(1)");
        card.put("backgroundOverlay", 95);

        mvc.perform(post("/api/v1/admin/preview").param("lang", "en").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(content)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors['card.fullName']").value("required"))
                .andExpect(jsonPath("$.errors['card.phone']").value("contactRequired"))
                .andExpect(jsonPath("$.errors['card.email']").value("contactRequired"))
                .andExpect(jsonPath("$.errors['card.website']").value("invalid"))
                .andExpect(jsonPath("$.errors['card.address.vi']").value("required"))
                .andExpect(jsonPath("$.errors['card.backBackgroundUrl']").value("invalid"))
                .andExpect(jsonPath("$.errors['card.backgroundOverlay']").value("outOfRange"));
    }

    @Test
    void editedHeadingsReachTheLandingPageAndMissingOnesFallBack() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ObjectNode headings = content.putObject("headings");
        headings.putObject("gallery").putObject("title").put("en", "Street frames").put("vi", "Khoảnh khắc phố");

        mvc.perform(put("/api/v1/admin/content").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(saveBody(stored, content)))
                .andExpect(status().isOk());

        mvc.perform(get("/api/v1/landing").param("lang", "vi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headings.gallery.title").value("Khoảnh khắc phố"))
                .andExpect(jsonPath("$.headings.gallery.eyebrow").value("02 — Tác phẩm chọn lọc"))
                .andExpect(jsonPath("$.headings.nav.work").value("Tác phẩm"));
        mvc.perform(get("/api/v1/landing").param("lang", "en"))
                .andExpect(jsonPath("$.headings.gallery.title").value("Street frames"))
                .andExpect(jsonPath("$.headings.contact.title").value("Let's make"));
    }

    @Test
    void invalidHeadingsListFieldErrors() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        ObjectNode headings = content.putObject("headings");
        ObjectNode gallery = headings.putObject("gallery");
        gallery.putObject("title").put("en", "Frames").put("vi", " ");
        gallery.putObject("bogus").put("en", "x").put("vi", "y");
        headings.putObject("footer");

        mvc.perform(post("/api/v1/admin/preview").param("lang", "en").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(content)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors['headings.gallery.title.vi']").value("required"))
                .andExpect(jsonPath("$.errors['headings.gallery.bogus']").value("invalid"))
                .andExpect(jsonPath("$.errors['headings.footer']").value("invalid"));
    }

    @Test
    void contentWithoutACardIsValid() throws Exception {
        JsonNode stored = loadStored();
        ObjectNode content = (ObjectNode) stored.get("content").deepCopy();
        content.remove("card");

        mvc.perform(post("/api/v1/admin/preview").param("lang", "en").header(HttpHeaders.AUTHORIZATION, AUTH)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(content)))
                .andExpect(status().isOk());
    }

    @Test
    void uploadsImagesAndServesThem() throws Exception {
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0x0D, 'I', 'H', 'D', 'R'};
        String body = mvc.perform(multipart("/api/v1/admin/uploads")
                        .file(new MockMultipartFile("file", "shot.png", "image/png", png))
                        .header(HttpHeaders.AUTHORIZATION, AUTH))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.url").value(startsWith("/uploads/")))
                .andReturn().getResponse().getContentAsString();

        String url = mapper.readTree(body).get("url").asString();
        mvc.perform(get(url)).andExpect(status().isOk());
    }

    @Test
    void unknownUploadIsNotFound() throws Exception {
        mvc.perform(get("/uploads/00000000-0000-0000-0000-000000000000.png")).andExpect(status().isNotFound());
        mvc.perform(get("/uploads/..%2Fsecret.png")).andExpect(status().isNotFound());
    }

    @Test
    void contactMessagesAreStoredAndListedForAdmins() throws Exception {
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON).content("""
                        {"name":"Lan","email":"lan@example.com","projectType":"event","message":"Chụp sự kiện ra mắt sản phẩm"}"""))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/v1/admin/messages")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/admin/messages").header(HttpHeaders.AUTHORIZATION, AUTH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Lan"))
                .andExpect(jsonPath("$[0].message").value("Chụp sự kiện ra mắt sản phẩm"))
                .andExpect(jsonPath("$[0].receivedAt").exists());
    }

    @Test
    void rejectsNonImageUploads() throws Exception {
        mvc.perform(multipart("/api/v1/admin/uploads")
                        .file(new MockMultipartFile("file", "x.svg", "image/svg+xml", "<svg onload=alert(1)>".getBytes()))
                        .header(HttpHeaders.AUTHORIZATION, AUTH))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.file").value("unsupportedType"));
    }
}
