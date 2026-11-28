-- Initial schema. Kept to SQL that runs on both PostgreSQL (production) and H2 in PostgreSQL mode (dev/tests).

-- One row per saved version of the bilingual content document (JSON). The highest version is live.
-- The primary key doubles as the optimistic lock: two saves of the same base version cannot both insert.
CREATE TABLE content_revision (
    version     BIGINT PRIMARY KEY,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    body        TEXT NOT NULL
);

-- Dashboard image uploads, served at /uploads/<name>.
CREATE TABLE uploaded_image (
    name          VARCHAR(64) PRIMARY KEY,
    content_type  VARCHAR(40) NOT NULL,
    data          BYTEA NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Enquiries from the public contact form.
CREATE TABLE contact_message (
    id            VARCHAR(36) PRIMARY KEY,
    name          VARCHAR(80) NOT NULL,
    email         VARCHAR(120) NOT NULL,
    project_type  VARCHAR(40),
    message       VARCHAR(2000) NOT NULL,
    received_at   TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX contact_message_received_at_idx ON contact_message (received_at);
