package com.streetlens.portfolio.common;

public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException() {
        super("A valid admin password is required");
    }
}
