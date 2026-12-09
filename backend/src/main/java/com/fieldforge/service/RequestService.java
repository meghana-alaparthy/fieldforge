package com.fieldforge.service;

import com.fieldforge.events.EventBus;
import com.fieldforge.events.FieldEvent;
import com.fieldforge.events.InMemoryEventBus;
import com.fieldforge.model.FieldRequest;
import com.fieldforge.model.RequestStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Runs the request pipeline: submit -> queue -> process -> notify.
 * Each stage publishes an event on the bus; processing retries up to
 * three times on a transient failure before the request is marked FAILED.
 * A failure hook is exposed so tests can force a retry without touching
 * the real handlers.
 */
@Service
public class RequestService {

    public static final int MAX_ATTEMPTS = 3;

    private final EventBus bus;
    private final AssistantService assistant;
    private final Map<String, FieldRequest> store = new ConcurrentHashMap<>();
    private final List<String> notifications = new ArrayList<>();

    /** Test hook: when true, processing throws on the first N attempts. */
    private volatile int failProcessingAttempts = 0;

    public RequestService(EventBus bus, AssistantService assistant) {
        this.bus = bus;
        this.assistant = assistant;
        wireHandlers();
    }

    public RequestService() {
        this(new InMemoryEventBus(), new AssistantService());
    }

    private void wireHandlers() {
        bus.subscribe("request.submitted", e -> queue(e.requestId()));
        bus.subscribe("request.queued", e -> process(e.requestId()));
        bus.subscribe("request.processed", e -> notify(e.requestId()));
    }

    public FieldRequest submit(FieldRequest request) {
        store.put(request.getId(), request);
        bus.publish(new FieldEvent("request.submitted", request.getId()));
        return request;
    }

    private void queue(String requestId) {
        FieldRequest request = find(requestId).orElseThrow();
        request.advance(RequestStatus.QUEUED, "Placed on the processing queue");
        bus.publish(new FieldEvent("request.queued", requestId));
    }

    private void process(String requestId) {
        FieldRequest request = find(requestId).orElseThrow();
        int attempt = 0;
        while (attempt < MAX_ATTEMPTS) {
            attempt++;
            try {
                request.advance(RequestStatus.PROCESSING,
                        "Processing, attempt " + attempt + " of " + MAX_ATTEMPTS);
                maybeFailForTest();
                AssistantService.DraftPlan draft = assistant.draftPlan(request);
                request.setPlan(draft.plan());
                request.setSources(draft.sourceTitles());
                request.advance(RequestStatus.PLAN_READY, "Assistant drafted a plan from the field guide");
                bus.publish(new FieldEvent("request.processed", requestId));
                return;
            } catch (RuntimeException e) {
                request.addTimeline("PROCESSING",
                        "Attempt " + attempt + " failed (" + e.getMessage() + "), retrying");
                if (attempt >= MAX_ATTEMPTS) {
                    request.advance(RequestStatus.FAILED,
                            "Processing failed after " + MAX_ATTEMPTS + " attempts");
                    bus.publish(new FieldEvent("request.failed", requestId,
                            Map.of("reason", e.getMessage())));
                }
            }
        }
    }

    private void maybeFailForTest() {
        if (failProcessingAttempts > 0) {
            failProcessingAttempts--;
            throw new RuntimeException("simulated transient failure");
        }
    }

    private void notify(String requestId) {
        FieldRequest request = find(requestId).orElseThrow();
        String note = "Notification sent to " + request.getRequester()
                + ": plan ready for \"" + request.getTitle() + "\"";
        notifications.add(note);
        request.advance(RequestStatus.NOTIFIED, note);
        bus.publish(new FieldEvent("request.notified", requestId));
    }

    public Optional<FieldRequest> find(String id) {
        return Optional.ofNullable(store.get(id));
    }

    public Collection<FieldRequest> all() {
        return List.copyOf(store.values());
    }

    public List<String> notifications() {
        return List.copyOf(notifications);
    }

    public void setFailProcessingAttempts(int attempts) {
        this.failProcessingAttempts = attempts;
    }
}
