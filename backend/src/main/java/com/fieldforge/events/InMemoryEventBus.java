package com.fieldforge.events;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

/**
 * In-memory event bus used for local runs and tests. Delivery is
 * synchronous and in publish order. A dead-letter list keeps events whose
 * handler threw, so nothing is silently dropped.
 */
public class InMemoryEventBus implements EventBus {

    private final Map<String, List<Consumer<FieldEvent>>> subscribers = new ConcurrentHashMap<>();
    private final List<FieldEvent> published = new CopyOnWriteArrayList<>();
    private final List<FieldEvent> deadLetter = new CopyOnWriteArrayList<>();

    @Override
    public void publish(FieldEvent event) {
        published.add(event);
        for (Consumer<FieldEvent> handler : subscribers.getOrDefault(event.type(), List.of())) {
            try {
                handler.accept(event);
            } catch (RuntimeException e) {
                deadLetter.add(event);
            }
        }
    }

    @Override
    public void subscribe(String eventType, Consumer<FieldEvent> handler) {
        subscribers.computeIfAbsent(eventType, k -> new CopyOnWriteArrayList<>()).add(handler);
    }

    public List<FieldEvent> publishedEvents() {
        return List.copyOf(published);
    }

    public List<FieldEvent> deadLetterEvents() {
        return List.copyOf(deadLetter);
    }

    public List<FieldEvent> eventsOfType(String type) {
        List<FieldEvent> out = new ArrayList<>();
        for (FieldEvent event : published) {
            if (event.type().equals(type)) {
                out.add(event);
            }
        }
        return out;
    }
}
