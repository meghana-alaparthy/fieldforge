package com.fieldforge.service;

import com.fieldforge.model.FieldRequest;
import com.fieldforge.model.KnowledgeEntry;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Retrieval-grounded assistant. It scores the seeded knowledge base against
 * the request text, picks the best matches, and fills in a plan template
 * from those entries only. It never invents steps and never calls an
 * external model; if nothing matches, it falls back to the general
 * site-visit entry and says so.
 */
@Service
public class AssistantService {

    private static final int MAX_SOURCES = 2;

    public record DraftPlan(String plan, List<String> sourceTitles) {
    }

    public DraftPlan draftPlan(FieldRequest request) {
        List<KnowledgeEntry> matches = retrieve(request);
        StringBuilder plan = new StringBuilder();
        plan.append("Plan for \"").append(request.getTitle()).append("\"");
        if (request.getSite() != null && !request.getSite().isBlank()) {
            plan.append(" at ").append(request.getSite());
        }
        plan.append(".\n\n");

        if (matches.size() == 1 && matches.get(0).id().equals("kb-general-site-visit")) {
            plan.append("No close match was found in the field guide, so this follows the general site-visit checklist.\n\n");
        }

        int step = 1;
        for (KnowledgeEntry entry : matches) {
            plan.append("From \"").append(entry.title()).append("\":\n");
            for (String s : entry.steps()) {
                plan.append(step++).append(". ").append(s).append("\n");
            }
            plan.append("\n");
        }
        plan.append("Category: ").append(request.getCategory())
                .append(" | Priority: ").append(request.getPriority()).append(".");

        List<String> titles = matches.stream().map(KnowledgeEntry::title).toList();
        return new DraftPlan(plan.toString().strip(), titles);
    }

    /** Keyword-overlap retrieval: score each entry by keyword hits in the request text. */
    public List<KnowledgeEntry> retrieve(FieldRequest request) {
        String text = ((request.getTitle() == null ? "" : request.getTitle()) + " "
                + (request.getDescription() == null ? "" : request.getDescription()) + " "
                + (request.getCategory() == null ? "" : request.getCategory()))
                .toLowerCase();

        List<Scored> scored = new ArrayList<>();
        for (KnowledgeEntry entry : KnowledgeBase.ENTRIES) {
            if (entry.id().equals("kb-general-site-visit")) {
                continue;
            }
            int score = 0;
            for (String keyword : entry.keywords()) {
                if (text.contains(keyword)) {
                    score++;
                }
            }
            if (score > 0) {
                scored.add(new Scored(entry, score));
            }
        }
        scored.sort((a, b) -> Integer.compare(b.score(), a.score()));
        List<KnowledgeEntry> out = scored.stream()
                .limit(MAX_SOURCES)
                .map(Scored::entry)
                .toList();
        if (out.isEmpty()) {
            return List.of(KnowledgeBase.ENTRIES.stream()
                    .filter(e -> e.id().equals("kb-general-site-visit"))
                    .findFirst()
                    .orElseThrow());
        }
        return out;
    }

    private record Scored(KnowledgeEntry entry, int score) {
    }
}
