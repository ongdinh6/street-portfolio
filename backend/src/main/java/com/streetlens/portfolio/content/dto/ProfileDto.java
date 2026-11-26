package com.streetlens.portfolio.content.dto;

import java.util.List;

public record ProfileDto(
        String name,
        String role,
        String tagline,
        String bio,
        String location,
        String avatarUrl,
        String heroImageUrl,
        String email,
        String phone,
        List<SocialLinkDto> socials,
        List<StatDto> stats) {

    public record SocialLinkDto(String label, String url) {}

    public record StatDto(int value, String suffix, String label) {}
}
