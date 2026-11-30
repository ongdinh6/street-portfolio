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
 */
public record BusinessCard(
        String fullName,
        LocalizedText title,
        String organization,
        String phone,
        String email,
        String website,
        LocalizedText address,
        String signatureUrl) {}
