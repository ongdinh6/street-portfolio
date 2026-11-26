package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

public record Photo(
        String id,
        String imageUrl,
        PhotoCategory category,
        LocalizedText title,
        LocalizedText location,
        int year,
        String camera,
        Orientation orientation) {

    public enum Orientation { PORTRAIT, LANDSCAPE, SQUARE }
}
