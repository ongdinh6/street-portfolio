package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

public record ServiceOffering(String id, String icon, LocalizedText title, LocalizedText description) {}
