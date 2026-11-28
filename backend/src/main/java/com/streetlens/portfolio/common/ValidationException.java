package com.streetlens.portfolio.common;

import java.util.Map;

/** Rejected input. {@code errors} maps a field path (e.g. {@code photos[2].title.vi}) to an error code. */
public class ValidationException extends RuntimeException {

    private final Map<String, String> errors;

    public ValidationException(Map<String, String> errors) {
        super("Validation failed");
        this.errors = Map.copyOf(errors);
    }

    public Map<String, String> errors() {
        return errors;
    }
}
