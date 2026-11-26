package com.streetlens.portfolio.content.dto;

public record PhotoDto(
        String id,
        String imageUrl,
        String category,
        String categoryLabel,
        String title,
        String location,
        int year,
        String camera,
        String orientation) {}
