package com.streetlens.portfolio.content;

import java.time.Instant;

import com.streetlens.portfolio.content.domain.PortfolioContent;

/**
 * Persisted envelope around the content document.
 *
 * @param version   incremented on every save; used for optimistic locking (0 = built-in defaults, never saved)
 * @param updatedAt time of the last save, {@code null} while serving defaults
 */
public record StoredContent(long version, Instant updatedAt, PortfolioContent content) {}
