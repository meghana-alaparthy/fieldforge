package com.fieldforge.model;

import java.time.Instant;

public record TimelineEvent(String stage, String note, Instant at) {
    public TimelineEvent(String stage, String note) {
        this(stage, note, Instant.now());
    }
}
