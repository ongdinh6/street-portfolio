package com.streetlens.portfolio.web;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.content.dto.ProfileDto;

/**
 * Rewrites the SPA's {@code index.html} head with the saved profile: {@code <title>}, description,
 * Open Graph and Twitter card tags. Link-preview crawlers (Facebook, Zalo, Messenger, Slack, X…)
 * do not run JavaScript, so this is the only title / image they ever see.
 */
final class SocialMeta {

    private static final Pattern TITLE = Pattern.compile("<title>.*?</title>", Pattern.DOTALL);
    private static final Pattern DESCRIPTION = Pattern.compile("\\s*<meta\\s+name=\"description\"[^>]*>");
    private static final Pattern HTML_LANG = Pattern.compile("<html\\s+lang=\"[^\"]*\"");
    private static final int DESCRIPTION_MAX = 200;

    private SocialMeta() {}

    /**
     * @param baseUrl public origin, e.g. {@code https://example.com} (no trailing slash)
     * @param pageUrl canonical URL of the page being served
     */
    static String render(String template, ProfileDto profile, Lang lang, String baseUrl, String pageUrl) {
        String title = profile.role() == null || profile.role().isBlank()
                ? profile.name()
                : profile.name() + " — " + profile.role();
        String description = shorten(firstNonBlank(profile.bio(), profile.tagline(), title), DESCRIPTION_MAX);
        String image = absolute(profile.heroImageUrl(), baseUrl);
        boolean vi = lang == Lang.VI;

        StringBuilder meta = new StringBuilder()
                .append(tag("name", "description", description))
                .append(tag("property", "og:type", "website"))
                .append(tag("property", "og:site_name", profile.name()))
                .append(tag("property", "og:title", title))
                .append(tag("property", "og:description", description))
                .append(tag("property", "og:url", pageUrl))
                .append(tag("property", "og:locale", vi ? "vi_VN" : "en_US"))
                .append(tag("property", "og:locale:alternate", vi ? "en_US" : "vi_VN"));
        if (image != null) {
            meta.append(tag("property", "og:image", image))
                    .append(tag("property", "og:image:alt", title))
                    .append(tag("name", "twitter:image", image));
        }
        meta.append(tag("name", "twitter:card", image != null ? "summary_large_image" : "summary"))
                .append(tag("name", "twitter:title", title))
                .append(tag("name", "twitter:description", description));

        String html = DESCRIPTION.matcher(template).replaceFirst("");
        html = TITLE.matcher(html).replaceFirst(Matcher.quoteReplacement("<title>" + escape(title) + "</title>"));
        html = HTML_LANG.matcher(html).replaceFirst("<html lang=\"" + (vi ? "vi" : "en") + "\"");
        int head = html.indexOf("</head>");
        return head < 0 ? html : html.substring(0, head) + meta + "  " + html.substring(head);
    }

    private static String tag(String attr, String key, String value) {
        return "    <meta " + attr + "=\"" + key + "\" content=\"" + escape(value) + "\" />\n";
    }

    /** Same-origin paths such as {@code /uploads/x.jpg} become absolute; crawlers need a full URL. */
    static String absolute(String url, String baseUrl) {
        if (url == null || url.isBlank()) {
            return null;
        }
        if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
        }
        return baseUrl + (url.startsWith("/") ? url : "/" + url);
    }

    static String shorten(String text, int max) {
        String flat = text.replaceAll("\\s+", " ").trim();
        if (flat.length() <= max) {
            return flat;
        }
        int cut = flat.lastIndexOf(' ', max - 1);
        return flat.substring(0, cut > max / 2 ? cut : max - 1).replaceAll("[\\s,;:.—-]+$", "") + "…";
    }

    static String escape(String value) {
        StringBuilder out = new StringBuilder(value.length());
        for (char c : value.toCharArray()) {
            switch (c) {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\'' -> out.append("&#39;");
                default -> out.append(c);
            }
        }
        return out.toString();
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) {
                return v;
            }
        }
        return "";
    }
}
