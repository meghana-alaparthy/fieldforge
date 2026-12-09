package com.fieldforge.model;

import java.util.List;

public record KnowledgeEntry(
        String id,
        String title,
        List<String> keywords,
        String summary,
        List<String> steps) {
}
