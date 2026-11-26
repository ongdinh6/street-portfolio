package com.streetlens.portfolio.content.domain;

import java.util.List;

import com.streetlens.portfolio.common.LocalizedText;

public record Profile(
        String name,
        LocalizedText role,
        LocalizedText tagline,
        LocalizedText bio,
        LocalizedText location,
        String avatarUrl,
        String heroImageUrl,
        String email,
        String phone,
        List<SocialLink> socials,
        List<Stat> stats) {

    public record SocialLink(String label, String url) {}

    public record Stat(int value, String suffix, LocalizedText label) {}
}
