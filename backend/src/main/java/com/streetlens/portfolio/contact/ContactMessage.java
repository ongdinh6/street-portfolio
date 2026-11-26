package com.streetlens.portfolio.contact;

import java.time.Instant;

public record ContactMessage(String id, String name, String email, String projectType, String message, Instant receivedAt) {}
