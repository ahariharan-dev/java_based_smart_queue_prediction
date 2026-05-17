/**
 * ============================================================
 *  QueuePredictor.java — Core prediction & calculation logic
 *  Smart Queue Prediction System (Core Java Module)
 * ============================================================
 *
 *  Demonstrates: Static methods, Enums, Mathematical calculations
 */

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Contains all queue prediction algorithms.
 */
public class QueuePredictor {

    // ---- Crowd intensity thresholds ----
    private static final int THRESHOLD_LOW = 10;
    private static final int THRESHOLD_MEDIUM = 25;
    private static final int THRESHOLD_HIGH = 50;

    /**
     * Calculate estimated waiting time in minutes.
     *
     * @param people      Number of people in queue
     * @param serviceTime Average service time per person (minutes)
     * @param counters    Number of active service counters
     * @param priority    Priority level of the person
     * @return Estimated wait time in minutes
     * @throws IllegalArgumentException if inputs are invalid
     */
    public static double calculateWaitingTime(int people, double serviceTime, int counters, Priority priority) {
        if (people < 0) throw new IllegalArgumentException("People count cannot be negative.");
        if (serviceTime <= 0) throw new IllegalArgumentException("Service time must be positive.");
        if (counters <= 0) throw new IllegalArgumentException("At least one counter must be active.");

        double rawWait = (people * serviceTime) / counters;
        return Math.max(0, rawWait * priority.getMultiplier());
    }

    /**
     * Determine crowd intensity level.
     *
     * @param people Number of people in queue
     * @return Crowd level string: "LOW", "MEDIUM", "HIGH", or "CRITICAL"
     */
    public static String getCrowdIntensity(int people) {
        if (people <= THRESHOLD_LOW) return "LOW";
        if (people <= THRESHOLD_MEDIUM) return "MEDIUM";
        if (people <= THRESHOLD_HIGH) return "HIGH";
        return "CRITICAL";
    }

    /**
     * Calculate queue pressure (0–100 scale).
     *
     * @param people   Number of people
     * @param counters Number of counters
     * @return Pressure percentage
     */
    public static int getQueuePressure(int people, int counters) {
        if (counters <= 0) return 100;
        double ratio = (double) people / counters;
        return (int) Math.min(100, Math.round((ratio / 20.0) * 100));
    }

    /**
     * Calculate frustration score (0–10 scale).
     * Composite of wait time and crowd level.
     *
     * @param waitTime   Estimated wait in minutes
     * @param crowdLevel Crowd intensity string
     * @return Frustration score
     */
    public static double getFrustrationScore(double waitTime, String crowdLevel) {
        double crowdWeight;
        switch (crowdLevel) {
            case "LOW":      crowdWeight = 0; break;
            case "MEDIUM":   crowdWeight = 1.5; break;
            case "HIGH":     crowdWeight = 3.5; break;
            case "CRITICAL": crowdWeight = 5.0; break;
            default:         crowdWeight = 0; break;
        }
        double waitComponent = Math.min(5.0, (waitTime / 60.0) * 5.0);
        return Math.min(10.0, waitComponent + crowdWeight);
    }

    /**
     * Get expected service completion time.
     *
     * @param waitMinutes Estimated wait in minutes
     * @return Formatted timestamp string
     */
    public static String getCompletionTime(double waitMinutes) {
        LocalDateTime completion = LocalDateTime.now().plusMinutes((long) Math.ceil(waitMinutes));
        return completion.format(DateTimeFormatter.ofPattern("hh:mm:ss a"));
    }

    /**
     * Get a human-readable summary of the prediction.
     */
    public static String getSummary(int people, double serviceTime, int counters, Priority priority) {
        double waitTime = calculateWaitingTime(people, serviceTime, counters, priority);
        String crowd = getCrowdIntensity(people);
        int pressure = getQueuePressure(people, counters);
        double frustration = getFrustrationScore(waitTime, crowd);
        String completion = getCompletionTime(waitTime);

        StringBuilder sb = new StringBuilder();
        sb.append("\n╔══════════════════════════════════════════╗\n");
        sb.append("║       QUEUE PREDICTION RESULTS           ║\n");
        sb.append("╠══════════════════════════════════════════╣\n");
        sb.append(String.format("║  People in Queue    : %-18d ║\n", people));
        sb.append(String.format("║  Service Time       : %-14.1f min ║\n", serviceTime));
        sb.append(String.format("║  Active Counters    : %-18d ║\n", counters));
        sb.append(String.format("║  Priority Level     : %-18s ║\n", priority));
        sb.append("╠══════════════════════════════════════════╣\n");
        sb.append(String.format("║  Est. Waiting Time  : %-14.1f min ║\n", waitTime));
        sb.append(String.format("║  Crowd Intensity    : %-18s ║\n", crowd));
        sb.append(String.format("║  Queue Pressure     : %-17d%% ║\n", pressure));
        sb.append(String.format("║  Frustration Score  : %-14.1f /10 ║\n", frustration));
        sb.append(String.format("║  Completion Time    : %-18s ║\n", completion));
        sb.append("╚══════════════════════════════════════════╝\n");
        return sb.toString();
    }
}
