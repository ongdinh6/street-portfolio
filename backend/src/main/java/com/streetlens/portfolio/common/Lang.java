package com.streetlens.portfolio.common;

import java.util.Locale;

/** Supported content languages. Unknown or missing values fall back to {@link #EN}. */
public enum Lang {
    EN, VI;

    public static Lang from(String raw) {
        if (raw == null || raw.isBlank()) {
            return EN;
        }
        String normalized = raw.trim().toLowerCase(Locale.ROOT);
        return normalized.startsWith("vi") ? VI : EN;
    }
}
