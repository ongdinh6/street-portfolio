package com.streetlens.portfolio.web;

import java.security.SecureRandom;
import java.util.Base64;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.streetlens.portfolio.admin.AdminAuthInterceptor;
import com.streetlens.portfolio.common.PortfolioProperties;

/** Admin auth on {@code /api/v1/admin/**}. Uploaded images are served by {@code UploadController}. */
@Configuration
@EnableConfigurationProperties(PortfolioProperties.class)
public class WebConfig implements WebMvcConfigurer {

    private static final Logger log = LoggerFactory.getLogger(WebConfig.class);

    private final String adminPassword;

    public WebConfig(PortfolioProperties properties) {
        this.adminPassword = resolvePassword(properties);
    }

    private static String resolvePassword(PortfolioProperties properties) {
        String configured = properties.admin() == null ? null : properties.admin().password();
        if (configured != null && !configured.isBlank()) {
            return configured;
        }
        byte[] bytes = new byte[18];
        new SecureRandom().nextBytes(bytes);
        String generated = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        log.warn("ADMIN_PASSWORD is not set. Generated a one-off dashboard password for this run: {}"
                + "  (set ADMIN_PASSWORD to keep a stable one)", generated);
        return generated;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AdminAuthInterceptor(adminPassword)).addPathPatterns("/api/v1/admin/**");
    }
}
