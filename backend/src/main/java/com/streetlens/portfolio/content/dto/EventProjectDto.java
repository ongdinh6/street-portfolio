package com.streetlens.portfolio.content.dto;

import java.util.List;

public record EventProjectDto(
        String id,
        String year,
        String title,
        String client,
        String role,
        String summary,
        List<String> highlights,
        String coverUrl) {}
