package com.fieldforge.service;

import com.fieldforge.model.KnowledgeEntry;

import java.util.List;

/**
 * Seeded field knowledge base. The assistant only ever answers from these
 * entries, so every plan it drafts can point back at a source entry.
 */
public class KnowledgeBase {

    public static final List<KnowledgeEntry> ENTRIES = List.of(
            new KnowledgeEntry(
                    "kb-pump-inspection",
                    "Pump inspection checklist",
                    List.of("pump", "motor", "vibration", "leak", "pressure", "inspection"),
                    "Routine inspection for centrifugal pumps and motors.",
                    List.of(
                            "Check for leaks around seals and flanges, and note any drips.",
                            "Measure vibration and bearing temperature against the last reading.",
                            "Verify suction and discharge pressure are within the normal range.",
                            "Listen for unusual noise and check the coupling guard is in place.",
                            "Log readings and flag anything outside the normal range for follow-up.")),
            new KnowledgeEntry(
                    "kb-hvac-filter",
                    "HVAC filter replacement",
                    List.of("hvac", "filter", "air", "vent", "airflow", "coil"),
                    "Replacing air filters and checking airflow on HVAC units.",
                    List.of(
                            "Shut the unit down and note the filter size and type before removing it.",
                            "Inspect the old filter for dust load and any damage to the frame.",
                            "Fit the new filter with the airflow arrow pointing the right way.",
                            "Restart the unit and check airflow at the nearest vent.",
                            "Record the change date so the next replacement is scheduled on time.")),
            new KnowledgeEntry(
                    "kb-solar-cleaning",
                    "Solar panel cleaning and check",
                    List.of("solar", "panel", "inverter", "cleaning", "output"),
                    "Cleaning solar panels and verifying inverter output.",
                    List.of(
                            "Check inverter output against the expected yield for the time of day.",
                            "Clean panels with water and a soft brush; never use abrasive tools.",
                            "Look for cracked glass, loose mounts, or damaged wiring.",
                            "Clear debris and vegetation shading any part of the array.",
                            "Re-check output after cleaning and record the before/after numbers.")),
            new KnowledgeEntry(
                    "kb-concrete-crack",
                    "Concrete crack assessment",
                    List.of("concrete", "crack", "foundation", "wall", "structural"),
                    "Assessing cracks in concrete walls, floors, and foundations.",
                    List.of(
                            "Measure the crack width and length, and photograph it with a scale.",
                            "Note whether the crack is vertical, horizontal, or diagonal.",
                            "Check for water seepage, displacement, or fresh dust along the crack.",
                            "Compare with any earlier records to see if it has grown.",
                            "Flag cracks wider than 3 mm or showing movement for a structural review.")),
            new KnowledgeEntry(
                    "kb-electrical-panel",
                    "Electrical panel safety check",
                    List.of("electrical", "panel", "breaker", "wiring", "voltage", "safety"),
                    "Safety inspection for electrical distribution panels.",
                    List.of(
                            "Only a qualified person opens a live panel; de-energize where possible.",
                            "Check breakers are labelled and none are tripped or discoloured.",
                            "Look for burnt smells, scorch marks, or loose wiring.",
                            "Verify the panel cover and dead-front are secure after inspection.",
                            "Record any breaker that trips repeatedly and raise it for repair.")),
            new KnowledgeEntry(
                    "kb-general-site-visit",
                    "General site visit",
                    List.of("visit", "site", "survey", "general", "assessment"),
                    "Fallback guidance for a general site visit or survey.",
                    List.of(
                            "Confirm the site contact and access arrangements before travelling.",
                            "Walk the site and photograph anything relevant to the request.",
                            "Note safety hazards and any equipment that needs attention.",
                            "Write up findings the same day while details are fresh.",
                            "Share the summary with the requester and agree next steps.")));

    private KnowledgeBase() {
    }
}
