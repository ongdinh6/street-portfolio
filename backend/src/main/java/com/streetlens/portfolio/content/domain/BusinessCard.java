package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

/**
 * The personal visiting card edited in the dashboard: the details encoded into its vCard QR code,
 * plus a handwritten signature image printed on the card. Optional in the document ({@code null}
 * until the card is first created).
 *
 * @param title        job title printed under the name (EN + VI)
 * @param organization optional studio / company name
 * @param website      optional http(s) link
 * @param address      optional; when present it needs both languages
 * @param signatureUrl optional uploaded (or drawn) signature image
 * @param frontBackgroundUrl optional background image for the front side
 * @param backBackgroundUrl  optional background image for the back side
 * @param backgroundOverlay  0–90: opacity (%) of the card-coloured veil laid over a background
 *                           image so the text stays readable; {@code null} means the default
 */
public record BusinessCard(
        String fullName,
        LocalizedText title,
        String organization,
        String phone,
        String email,
        String website,
        LocalizedText address,
        String signatureUrl,
        String frontBackgroundUrl,
        String backBackgroundUrl,
        Integer backgroundOverlay) {

    public static final int DEFAULT_OVERLAY = 60;
    public static final int MAX_OVERLAY = 90;
}
