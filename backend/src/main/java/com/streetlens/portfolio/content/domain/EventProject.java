package com.streetlens.portfolio.content.domain;

import java.util.List;

import com.streetlens.portfolio.common.LocalizedText;

/** A freelance media / event-organisation engagement. */
public record EventProject(
        String id,
        String year,
        LocalizedText title,
        LocalizedText client,
        LocalizedText role,
        LocalizedText summary,
        List<LocalizedText> highlights,
        String coverUrl) {}
