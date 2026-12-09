package com.fieldforge.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class FieldRequest {

    private final String id;
    private String title;
    private String site;
    private String category;
    private String priority;
    private String description;
    private String requester;
    private RequestStatus status;
    private final Instant createdAt;
    private String plan;
    private List<String> sources = new ArrayList<>();
    private final List<TimelineEvent> timeline = new ArrayList<>();

    public FieldRequest() {
        this.id = UUID.randomUUID().toString().substring(0, 8);
        this.status = RequestStatus.SUBMITTED;
        this.createdAt = Instant.now();
        addTimeline("SUBMITTED", "Request received");
    }

    public void advance(RequestStatus next, String note) {
        this.status = next;
        addTimeline(next.name(), note);
    }

    public void addTimeline(String stage, String note) {
        timeline.add(new TimelineEvent(stage, note));
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSite() { return site; }
    public void setSite(String site) { this.site = site; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getRequester() { return requester; }
    public void setRequester(String requester) { this.requester = requester; }
    public RequestStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }
    public List<String> getSources() { return sources; }
    public void setSources(List<String> sources) { this.sources = sources; }
    public List<TimelineEvent> getTimeline() { return timeline; }
}
