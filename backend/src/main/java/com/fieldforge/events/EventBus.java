package com.fieldforge.events;

import java.util.function.Consumer;

/**
 * Small event-bus abstraction. The in-memory implementation below runs the
 * whole pipeline offline; a cloud deployment would swap this for an
 * SQS / SNS / EventBridge backed implementation behind the same interface,
 * without changing the handlers.
 */
public interface EventBus {
    void publish(FieldEvent event);
    void subscribe(String eventType, Consumer<FieldEvent> handler);
}
