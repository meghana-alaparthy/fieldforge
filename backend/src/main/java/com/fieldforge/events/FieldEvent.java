package com.fieldforge.events;

import java.time.Instant;
import java.util.Map;

public record FieldEvent(String type, String requestId, Map<String, String> payload, Instant at) {
    public FieldEvent(String type, String requestId) {
        this(type, requestId, Map.of(), Instant.now());
    }

    public FieldEvent(String type, String requestId, Map<String, String> payload) {
        this(type, requestId, payload, Instant.now());
    }
}
