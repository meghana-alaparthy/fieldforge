package com.fieldforge;

import com.fieldforge.model.FieldRequest;
import com.fieldforge.service.AssistantService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AssistantServiceTest {

    private final AssistantService assistant = new AssistantService();

    private FieldRequest request(String title, String description, String category) {
        FieldRequest r = new FieldRequest();
        r.setTitle(title);
        r.setDescription(description);
        r.setCategory(category);
        r.setPriority("medium");
        return r;
    }

    @Test
    void pumpRequestRetrievesPumpGuide() {
        FieldRequest r = request("Pump vibration high", "Centrifugal pump motor is vibrating and leaking at the seal", "inspection");
        List<String> sources = assistant.retrieve(r).stream()
                .map(e -> e.title()).toList();
        assertEquals("Pump inspection checklist", sources.get(0));
    }

    @Test
    void draftPlanIsGroundedInMatchedEntries() {
        FieldRequest r = request("Replace HVAC filter", "Airflow is weak at the vents, filter looks clogged", "repair");
        AssistantService.DraftPlan draft = assistant.draftPlan(r);
        assertTrue(draft.plan().contains("HVAC filter replacement"));
        assertTrue(draft.plan().contains("airflow arrow"));
        assertEquals(List.of("HVAC filter replacement"), draft.sourceTitles());
    }

    @Test
    void unknownRequestFallsBackToGeneralSiteVisit() {
        FieldRequest r = request("Check the fence line", "Walk the boundary and note any damage", "survey");
        AssistantService.DraftPlan draft = assistant.draftPlan(r);
        assertTrue(draft.plan().contains("general site-visit"));
        assertEquals(List.of("General site visit"), draft.sourceTitles());
    }

    @Test
    void planIncludesTitleSiteAndPriority() {
        FieldRequest r = request("Solar panel output low", "Inverter output dropped after the storm", "inspection");
        r.setSite("North Yard");
        r.setPriority("high");
        AssistantService.DraftPlan draft = assistant.draftPlan(r);
        assertTrue(draft.plan().contains("North Yard"));
        assertTrue(draft.plan().contains("Priority: high"));
        assertTrue(draft.sourceTitles().contains("Solar panel cleaning and check"));
    }
}
