package com.streetlens.portfolio.common;

/** A piece of copy available in every supported language. */
public record LocalizedText(String en, String vi) {

    public static LocalizedText of(String en, String vi) {
        return new LocalizedText(en, vi);
    }

    public String resolve(Lang lang) {
        return lang == Lang.VI ? vi : en;
    }
}
