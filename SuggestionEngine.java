/**
 * ============================================================
 *  SuggestionEngine.java — Smart recommendation engine
 *  Smart Queue Prediction System (Core Java Module)
 * ============================================================
 *
 *  Demonstrates: Collections, Conditional logic, Static methods
 */

import java.util.ArrayList;
import java.util.List;

/**
 * Generates context-aware smart suggestions based on queue state.
 */
public class SuggestionEngine {

    /**
     * Generate suggestions based on current queue conditions.
     *
     * @param people   Number of people in queue
     * @param hour     Current hour (0–23)
     * @param counters Number of active counters
     * @return List of suggestion strings
     */
    public static List<String> getSuggestions(int people, int hour, int counters) {
        List<String> suggestions = new ArrayList<>();
        String crowdLevel = QueuePredictor.getCrowdIntensity(people);

        // ---- Time-based suggestions ----
        if (hour >= 7 && hour < 9) {
            suggestions.add("🌅 Early morning rush detected. Consider visiting after 10 AM.");
        } else if (hour >= 11 && hour < 14) {
            suggestions.add("🍽️ High crowd detected near lunch hours (11 AM – 2 PM).");
            suggestions.add("💡 Tip: Visit before 11 AM or after 3 PM for shorter queues.");
        } else if (hour >= 15 && hour < 17) {
            suggestions.add("☀️ Visit after 3 PM for shorter queues — afternoon lull period.");
        } else if (hour >= 17 && hour < 19) {
            suggestions.add("🌆 Evening rush starting. Expect longer wait times.");
        } else if (hour >= 9 && hour < 11) {
            suggestions.add("⏰ Mid-morning sweet spot! Queues are typically 40% shorter now.");
        } else {
            suggestions.add("🌙 Off-peak hours. Minimal wait expected.");
        }

        // ---- Crowd-based suggestions ----
        switch (crowdLevel) {
            case "CRITICAL":
                suggestions.add("🚨 CRITICAL crowd! Strongly recommend postponing non-urgent visits.");
                suggestions.add("⏰ Current wait exceeds 45 min. Try alternative locations.");
                break;
            case "HIGH":
                suggestions.add("⚠️ High crowd detected. Wait may be 2x longer than average.");
                suggestions.add("📱 Use mobile check-in or online booking to skip the queue.");
                break;
            case "MEDIUM":
                suggestions.add("📊 Moderate crowd. Expected wait is within normal range.");
                break;
            case "LOW":
                suggestions.add("🎉 Low crowd — excellent time for service!");
                suggestions.add("⚡ Fast-track opportunity! Queue is nearly empty.");
                break;
        }

        // ---- Counter-based suggestions ----
        if (counters < 3 && people > 15) {
            suggestions.add("🔧 Insufficient counters for current crowd. More counters recommended.");
        }
        if (counters >= 3) {
            suggestions.add("🏁 Multiple counters active. Check display for fastest counter.");
        }

        // ---- General tips ----
        suggestions.add("📋 Keep your documents/ID ready to speed up service.");
        suggestions.add("🪑 Recommended waiting area available near the display board.");

        return suggestions;
    }

    /**
     * Print suggestions to console in a formatted manner.
     */
    public static void printSuggestions(int people, int hour, int counters) {
        List<String> tips = getSuggestions(people, hour, counters);

        System.out.println("\n┌──────────── SMART SUGGESTIONS ────────────┐");
        for (String tip : tips) {
            System.out.println("│  " + tip);
        }
        System.out.println("└───────────────────────────────────────────┘");
    }
}
