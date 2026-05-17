import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class ReportGenerator {
    private static final String REPORTS_DIR = "reports";

    public static String generateDailyReport(List<QueueEntry> entries, int counters, double avgServiceTime) throws IOException {
        File dir = new File(REPORTS_DIR);
        if (!dir.exists()) dir.mkdirs();

        String dateStr = LocalDate.now().toString();
        String fileName = REPORTS_DIR + "/daily_report_" + dateStr + ".txt";

        long totalServed = entries.stream().filter(e -> e.getStatus() == TokenStatus.COMPLETED).count();
        long totalWaiting = entries.stream().filter(e -> e.getStatus() == TokenStatus.WAITING).count();
        long emergencyCount = entries.stream().filter(e -> e.getPriority() == Priority.EMERGENCY).count();
        double avgWait = entries.stream().filter(e -> e.getEstimatedWaitTime() > 0).mapToDouble(QueueEntry::getEstimatedWaitTime).average().orElse(0);
        String crowd = QueuePredictor.getCrowdIntensity(entries.size());
        int pressure = QueuePredictor.getQueuePressure(entries.size(), counters);

        try (BufferedWriter w = new BufferedWriter(new FileWriter(fileName))) {
            w.write("======= SMART QUEUE - DAILY REPORT =======\n");
            w.write("Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm:ss a")) + "\n\n");
            w.write("--- SUMMARY ---\n");
            w.write(String.format("Total Tokens: %d | Served: %d | Waiting: %d\n", entries.size(), totalServed, totalWaiting));
            w.write(String.format("Emergency: %d | Avg Wait: %.1f min\n", emergencyCount, avgWait));
            w.write(String.format("Counters: %d | Crowd: %s | Pressure: %d%%\n", counters, crowd, pressure));
            w.write(String.format("Efficiency: %d%%\n\n", Math.max(0, 100 - pressure)));
            w.write("--- TOKEN LOG ---\n");
            for (QueueEntry e : entries) { w.write("  " + e.toString() + "\n"); }
            w.write("\n=== End of Report ===\n");
        }
        System.out.println("Report saved: " + fileName);
        return fileName;
    }
}
