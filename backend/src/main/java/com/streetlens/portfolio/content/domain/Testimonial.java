package com.streetlens.portfolio.content.domain;

import com.streetlens.portfolio.common.LocalizedText;

public record Testimonial(String author, LocalizedText company, LocalizedText quote) {}
