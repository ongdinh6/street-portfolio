package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

public enum PhotoCategory {
    STREET(LocalizedText.of("Street", "Đường phố")),
    PORTRAIT(LocalizedText.of("Portrait", "Chân dung")),
    NIGHT(LocalizedText.of("Night", "Đêm")),
    EVENT(LocalizedText.of("Event", "Sự kiện"));

    private final LocalizedText label;

    PhotoCategory(LocalizedText label) {
        this.label = label;
    }

    public LocalizedText label() {
        return label;
    }
}
