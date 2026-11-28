package com.streetlens.portfolio.web;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.content.ContentService;

/**
 * Serves the bundled SPA {@code index.html} for {@code /} and every extension-less client-side route
 * (anything except {@code /api}, {@code /actuator} and {@code /uploads}), with the {@code <head>}
 * filled from the saved profile so shared links show the right name, description and hero image.
 *
 * <p>The page language follows the usual {@code ?lang} › {@code Accept-Language} › English order;
 * share {@code /?lang=vi} for a Vietnamese preview. Served {@code no-cache} so a dashboard save shows
 * up on the next fetch.
 */
@Controller
public class SpaForwardController {

    private static final String ROUTE = "{path:^(?!api$|actuator$|uploads$)[^\\.]*$}";

    private final ContentService content;
    private final Resource indexHtml = new ClassPathResource("static/index.html");
    private volatile String template;

    public SpaForwardController(ContentService content) {
        this.content = content;
    }

    @GetMapping({"/", "/" + ROUTE, "/" + ROUTE + "/{rest:[^\\.]*}"})
    public ResponseEntity<String> index(@RequestParam(required = false) String lang,
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage) {
        String html = template();
        if (html == null) {
            // Backend running without the built SPA (plain `spring-boot:run` in dev): nothing to serve.
            return ResponseEntity.notFound().build();
        }
        Lang resolved = Lang.resolve(lang, acceptLanguage);
        String baseUrl = ServletUriComponentsBuilder.fromCurrentContextPath().replaceQuery(null).build().toUriString();
        String pageUrl = ServletUriComponentsBuilder.fromCurrentRequest().build().toUriString();
        return ResponseEntity.ok()
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8))
                .cacheControl(CacheControl.noCache())
                .body(SocialMeta.render(html, content.profile(resolved), resolved, baseUrl, pageUrl));
    }

    /** index.html is part of the jar and never changes at runtime, so it is read once. */
    private String template() {
        String cached = template;
        if (cached == null && indexHtml.exists()) {
            try (InputStream in = indexHtml.getInputStream()) {
                cached = new String(in.readAllBytes(), StandardCharsets.UTF_8);
                template = cached;
            } catch (IOException e) {
                throw new UncheckedIOException("Cannot read SPA index.html", e);
            }
        }
        return cached;
    }
}
