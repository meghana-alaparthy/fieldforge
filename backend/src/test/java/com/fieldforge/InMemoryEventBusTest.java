package com.fieldforge;

import com.fieldforge.events.FieldEvent;
import com.fieldforge.events.InMemoryEventBus;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class InMemoryEventBusTest {

    @Test
    void publishDeliversToSubscribersInOrder() {
        InMemoryEventBus bus = new InMemoryEventBus();
        List<String> seen = new ArrayList<>();
        bus.subscribe("request.submitted", e -> seen.add("first:" + e.requestId()));
        bus.subscribe("request.submitted", e -> seen.add("second:" + e.requestId()));

        bus.publish(new FieldEvent("request.submitted", "abc123"));

        assertEquals(List.of("first:abc123", "second:abc123"), seen);
        assertEquals(1, bus.publishedEvents().size());
    }

    @Test
    void throwingHandlerGoesToDeadLetterAndOthersStillRun() {
        InMemoryEventBus bus = new InMemoryEventBus();
        List<String> seen = new ArrayList<>();
        bus.subscribe("request.queued", e -> { throw new RuntimeException("boom"); });
        bus.subscribe("request.queued", e -> seen.add("ran"));

        bus.publish(new FieldEvent("request.queued", "abc123"));

        assertEquals(List.of("ran"), seen);
        assertEquals(1, bus.deadLetterEvents().size());
    }

    @Test
    void eventsOfTypeFiltersCorrectly() {
        InMemoryEventBus bus = new InMemoryEventBus();
        bus.publish(new FieldEvent("request.submitted", "a"));
        bus.publish(new FieldEvent("request.queued", "a"));
        bus.publish(new FieldEvent("request.submitted", "b"));

        assertEquals(2, bus.eventsOfType("request.submitted").size());
        assertEquals(1, bus.eventsOfType("request.queued").size());
        assertTrue(bus.eventsOfType("request.failed").isEmpty());
    }
}
