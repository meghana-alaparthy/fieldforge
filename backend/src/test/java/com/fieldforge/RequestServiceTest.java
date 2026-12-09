package com.fieldforge;

import com.fieldforge.events.InMemoryEventBus;
import com.fieldforge.model.FieldRequest;
import com.fieldforge.model.RequestStatus;
import com.fieldforge.service.AssistantService;
import com.fieldforge.service.RequestService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RequestServiceTest {

    private FieldRequest request(String title) {
        FieldRequest r = new FieldRequest();
        r.setTitle(title);
        r.setSite("Warehouse B");
        r.setCategory("inspection");
        r.setPriority("high");
        r.setDescription("Pump motor is vibrating and leaking at the seal");
        r.setRequester("Dana");
        return r;
    }

    @Test
    void submitRunsFullPipelineToNotified() {
        InMemoryEventBus bus = new InMemoryEventBus();
        RequestService service = new RequestService(bus, new AssistantService());
        FieldRequest saved = service.submit(request("Pump vibration high"));

        assertEquals(RequestStatus.NOTIFIED, saved.getStatus());
        assertTrue(saved.getPlan() != null && !saved.getPlan().isBlank());
        assertEquals(1, service.notifications().size());
        assertEquals(5, saved.getTimeline().size()); // submitted, queued, processing, plan ready, notified
        assertEquals(1, bus.eventsOfType("request.submitted").size());
        assertEquals(1, bus.eventsOfType("request.notified").size());
        assertTrue(bus.deadLetterEvents().isEmpty());
    }

    @Test
    void transientFailureRetriesAndStillSucceeds() {
        InMemoryEventBus bus = new InMemoryEventBus();
        RequestService service = new RequestService(bus, new AssistantService());
        service.setFailProcessingAttempts(2);
        FieldRequest saved = service.submit(request("Pump vibration high"));

        assertEquals(RequestStatus.NOTIFIED, saved.getStatus());
        long retries = saved.getTimeline().stream()
                .filter(e -> e.note().contains("retrying")).count();
        assertEquals(2, retries);
    }

    @Test
    void persistentFailureMarksRequestFailedAfterThreeAttempts() {
        InMemoryEventBus bus = new InMemoryEventBus();
        RequestService service = new RequestService(bus, new AssistantService());
        service.setFailProcessingAttempts(10);
        FieldRequest saved = service.submit(request("Pump vibration high"));

        assertEquals(RequestStatus.FAILED, saved.getStatus());
        assertEquals(1, bus.eventsOfType("request.failed").size());
        assertTrue(service.notifications().isEmpty());
    }
}
