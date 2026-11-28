package com.streetlens.portfolio.admin;

import java.util.Map;

import org.springframework.stereotype.Service;

import com.streetlens.portfolio.common.Lang;
import com.streetlens.portfolio.common.ValidationException;
import com.streetlens.portfolio.content.ContentRepository;
import com.streetlens.portfolio.content.ContentService;
import com.streetlens.portfolio.content.StoredContent;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.dto.LandingDto;

/** Read / preview / save for the dashboard. Preview and save run the same validation. */
@Service
public class ContentAdminService {

    private final ContentRepository repository;
    private final ContentService contentService;

    public ContentAdminService(ContentRepository repository, ContentService contentService) {
        this.repository = repository;
        this.contentService = contentService;
    }

    public StoredContent current() {
        return repository.snapshot();
    }

    /** Renders a draft exactly as the public landing endpoint would, without saving it. */
    public LandingDto preview(PortfolioContent draft, Lang lang) {
        requireValid(draft);
        return contentService.landing(lang, draft);
    }

    public StoredContent save(PortfolioContent content, long expectedVersion) {
        requireValid(content);
        return repository.save(content, expectedVersion);
    }

    private static void requireValid(PortfolioContent content) {
        Map<String, String> errors = ContentValidator.validate(content);
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
}
