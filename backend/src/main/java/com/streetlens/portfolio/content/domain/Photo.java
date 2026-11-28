package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

/** A gallery photo. {@code category} is the key of a {@link PhotoCategory}. */
public record Photo(
        String id,
        String imageUrl,
        String category,
        LocalizedText title,
        LocalizedText location,
        int year,
        String camera,
        Orientation orientation) {

    public enum Orientation { PORTRAIT, LANDSCAPE, SQUARE }
}
