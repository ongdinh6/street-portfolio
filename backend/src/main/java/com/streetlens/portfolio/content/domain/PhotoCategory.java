package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

/**
 * A gallery filter. {@code key} is the stable, URL-safe identifier that photos reference
 * (e.g. {@code "street"}); {@code label} is what visitors see.
 */
public record PhotoCategory(String key, LocalizedText label) {}
