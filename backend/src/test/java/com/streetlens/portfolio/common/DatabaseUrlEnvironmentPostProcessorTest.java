package com.streetlens.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class DatabaseUrlEnvironmentPostProcessorTest {

    @Test
    void convertsRenderInternalUrl() {
        assertThat(DatabaseUrlEnvironmentPostProcessor.toJdbcProperties(
                "postgresql://portfolio:s3cr%40t@dpg-abc123-a/portfolio_db"))
                .containsEntry("JDBC_DATABASE_URL", "jdbc:postgresql://dpg-abc123-a/portfolio_db")
                .containsEntry("JDBC_DATABASE_USERNAME", "portfolio")
                .containsEntry("JDBC_DATABASE_PASSWORD", "s3cr@t");
    }

    @Test
    void keepsPortAndQuery() {
        assertThat(DatabaseUrlEnvironmentPostProcessor.toJdbcProperties(
                "postgres://u:p@db.example.com:6543/app?sslmode=require"))
                .containsEntry("JDBC_DATABASE_URL", "jdbc:postgresql://db.example.com:6543/app?sslmode=require");
    }

    @Test
    void passesJdbcUrlsThrough() {
        assertThat(DatabaseUrlEnvironmentPostProcessor.toJdbcProperties("jdbc:postgresql://h/db"))
                .containsOnlyKeys("JDBC_DATABASE_URL");
    }

    @Test
    void rejectsOtherSchemes() {
        assertThatThrownBy(() -> DatabaseUrlEnvironmentPostProcessor.toJdbcProperties("mysql://u:p@h/db"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void explicitJdbcVariablesWin() {
        MockEnvironment env = new MockEnvironment()
                .withProperty("DATABASE_URL", "postgresql://u:p@h/db")
                .withProperty("JDBC_DATABASE_URL", "jdbc:postgresql://override/db");
        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, null);
        assertThat(env.getProperty("JDBC_DATABASE_URL")).isEqualTo("jdbc:postgresql://override/db");
        assertThat(env.getProperty("JDBC_DATABASE_USERNAME")).isEqualTo("u");
    }

    @Test
    void doesNothingWithoutDatabaseUrl() {
        MockEnvironment env = new MockEnvironment();
        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, null);
        assertThat(env.getPropertySources().contains(DatabaseUrlEnvironmentPostProcessor.SOURCE_NAME)).isFalse();
    }
}
