/**
 * ============================================================
 *  TokenManager.java — Token generation & queue management
 *  Smart Queue Prediction System (Core Java Module)
 * ============================================================
 *
 *  Demonstrates: Collections, PriorityQueue, Exception handling
 */

import java.util.PriorityQueue;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

/**
 * Manages tokens with priority-based ordering.
 */
public class TokenManager {

    private int tokenCounter;
    private final PriorityQueue<QueueEntry> waitingQueue;
    private final List<QueueEntry> allTokens;
    private QueueEntry currentlyServing;

    public TokenManager() {
        this.tokenCounter = 0;
        this.waitingQueue = new PriorityQueue<>();
        this.allTokens = new ArrayList<>();
        this.currentlyServing = null;
    }

    /**
     * Generate a new token and add to queue.
     *
     * @param name     Person's name
     * @param priority Priority level
     * @return The newly created QueueEntry
     */
    public QueueEntry generateToken(String name, Priority priority) {
        tokenCounter++;
        String tokenNum = String.format("TKN-%04d", tokenCounter);
        QueueEntry entry = new QueueEntry(tokenNum, name, priority);
        entry.setPosition(waitingQueue.size() + 1);
        waitingQueue.add(entry);
        allTokens.add(entry);

        System.out.println("✅ Token generated: " + entry);
        return entry;
    }

    /**
     * Process the next person in queue (highest priority first).
     *
     * @return The QueueEntry being served
     * @throws NoSuchElementException if queue is empty
     */
    public QueueEntry processNextToken() {
        // Complete current serving
        if (currentlyServing != null) {
            currentlyServing.setStatus(TokenStatus.COMPLETED);
            System.out.println("✔️  Completed: " + currentlyServing.getTokenNumber());
        }

        if (waitingQueue.isEmpty()) {
            throw new NoSuchElementException("⚠️ Queue is empty! No tokens to process.");
        }

        currentlyServing = waitingQueue.poll();
        currentlyServing.setStatus(TokenStatus.SERVING);
        recalcPositions();

        System.out.println("▶️  Now serving: " + currentlyServing);
        return currentlyServing;
    }

    /**
     * Recalculate position numbers for waiting entries.
     */
    private void recalcPositions() {
        int pos = 1;
        // PriorityQueue iterator doesn't guarantee order, so use sorted copy
        List<QueueEntry> sorted = new ArrayList<>(waitingQueue);
        sorted.sort(null); // uses Comparable
        for (QueueEntry e : sorted) {
            e.setPosition(pos++);
        }
    }

    /**
     * Get current queue status summary.
     */
    public String getQueueStatus() {
        StringBuilder sb = new StringBuilder();
        sb.append("\n┌──────────── QUEUE STATUS ────────────┐\n");
        sb.append(String.format("│  Total Tokens   : %-18d │\n", tokenCounter));
        sb.append(String.format("│  Waiting        : %-18d │\n", waitingQueue.size()));
        sb.append(String.format("│  Now Serving    : %-18s │\n",
                currentlyServing != null ? currentlyServing.getTokenNumber() : "None"));

        long completed = allTokens.stream().filter(t -> t.getStatus() == TokenStatus.COMPLETED).count();
        sb.append(String.format("│  Completed      : %-18d │\n", completed));
        sb.append("└──────────────────────────────────────┘\n");

        // List waiting entries
        if (!waitingQueue.isEmpty()) {
            sb.append("\n  Waiting Queue:\n");
            List<QueueEntry> sorted = new ArrayList<>(waitingQueue);
            sorted.sort(null);
            for (QueueEntry e : sorted) {
                sb.append("    " + e + "\n");
            }
        }

        return sb.toString();
    }

    /**
     * Get number of waiting entries.
     */
    public int getWaitingCount() {
        return waitingQueue.size();
    }

    /**
     * Get all tokens (for report generation).
     */
    public List<QueueEntry> getAllTokens() {
        return new ArrayList<>(allTokens);
    }

    /**
     * Get total tokens generated.
     */
    public int getTotalGenerated() {
        return tokenCounter;
    }
}
