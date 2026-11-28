package com.streetlens.portfolio.common;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * {@code portfolio.*} settings.
 *
 * @param dataDir directory holding {@code content.json} and {@code uploads/} (env {@code PORTFOLIO_DATA_DIR})
 * @param admin   dashboard settings
 */
@ConfigurationProperties("portfolio")
public record PortfolioProperties(@DefaultValue("./data") Path dataDir, @DefaultValue Admin admin) {

    /** @param password shared secret for {@code /api/v1/admin/**} (env {@code ADMIN_PASSWORD}); blank = generate one at startup */
    public record Admin(String password) {}
}
