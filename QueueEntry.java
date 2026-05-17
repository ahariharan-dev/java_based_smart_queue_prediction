/**
 * ============================================================
 *  QueueEntry.java — Model class for a queue entry
 *  Smart Queue Prediction System (Core Java Module)
 * ============================================================
 *
 *  Demonstrates: OOP, Comparable interface, Enums, Encapsulation
 */

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Priority levels for queue entries.
 */
enum Priority {
    NORMAL(1.0, 3),
    SENIOR(0.6, 2),
    EMERGENCY(0.1, 1);

    private final double multiplier;
    private final int rank; // lower rank = higher priority

    Priority(double multiplier, int rank) {
        this.multiplier = multiplier;
        this.rank = rank;
    }

    public double getMultiplier() { return multiplier; }
    public int getRank() { return rank; }
}

/**
 * Status of a queue token.
 */
enum TokenStatus {
    WAITING, SERVING, COMPLETED
}

/**
 * Represents a single person/token in the queue.
 * Implements Comparable for priority-based ordering.
 */
public class QueueEntry implements Comparable<QueueEntry> {

    // ---- Fields ----
    private final String tokenNumber;
    private final String name;
    private final Priority priority;
    private final LocalDateTime arrivalTime;
    private double estimatedWaitTime; // in minutes
    private TokenStatus status;
    private int position;

    // ---- Constructors ----

    /**
     * Full constructor.
     *
     * @param tokenNumber Unique token ID (e.g., "TKN-0001")
     * @param name        Name of the person
     * @param priority    Priority level
     */
    public QueueEntry(String tokenNumber, String name, Priority priority) {
        this.tokenNumber = tokenNumber;
        this.name = name;
        this.priority = priority;
        this.arrivalTime = LocalDateTime.now();
        this.estimatedWaitTime = 0;
        this.status = TokenStatus.WAITING;
        this.position = 0;
    }

    // ---- Getters & Setters ----

    public String getTokenNumber() { return tokenNumber; }
    public String getName() { return name; }
    public Priority getPriority() { return priority; }
    public LocalDateTime getArrivalTime() { return arrivalTime; }

    public double getEstimatedWaitTime() { return estimatedWaitTime; }
    public void setEstimatedWaitTime(double minutes) { this.estimatedWaitTime = minutes; }

    public TokenStatus getStatus() { return status; }
    public void setStatus(TokenStatus status) { this.status = status; }

    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }

    /**
     * Get formatted arrival time string.
     */
    public String getFormattedArrival() {
        return arrivalTime.format(DateTimeFormatter.ofPattern("hh:mm:ss a"));
    }

    // ---- Comparable: sort by priority rank (emergency first) ----

    @Override
    public int compareTo(QueueEntry other) {
        return Integer.compare(this.priority.getRank(), other.priority.getRank());
    }

    // ---- toString ----

    @Override
    public String toString() {
        return String.format("[%s] %s | Priority: %-9s | Status: %-9s | Wait: %.1f min | Arrived: %s",
                tokenNumber, name, priority, status, estimatedWaitTime, getFormattedArrival());
    }
}
