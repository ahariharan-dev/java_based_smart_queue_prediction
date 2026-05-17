import java.util.Scanner;

/**
 * Main.java — Driver program demonstrating all queue system modules.
 * Run: javac *.java && java Main
 */
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        TokenManager tm = new TokenManager();

        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║   SMART QUEUE PREDICTION SYSTEM (Java)  ║");
        System.out.println("╚══════════════════════════════════════════╝\n");

        boolean running = true;
        while (running) {
            System.out.println("\n--- MENU ---");
            System.out.println("1. Predict Queue Metrics");
            System.out.println("2. Generate Token");
            System.out.println("3. Process Next Token");
            System.out.println("4. View Queue Status");
            System.out.println("5. Smart Suggestions");
            System.out.println("6. Generate Daily Report");
            System.out.println("7. Exit");
            System.out.print("Choose: ");

            int choice;
            try {
                choice = Integer.parseInt(sc.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Enter a number 1-7.");
                continue;
            }

            switch (choice) {
                case 1: // Predict
                    try {
                        System.out.print("People in queue: ");
                        int people = Integer.parseInt(sc.nextLine().trim());
                        System.out.print("Avg service time (min): ");
                        double sTime = Double.parseDouble(sc.nextLine().trim());
                        System.out.print("Active counters: ");
                        int counters = Integer.parseInt(sc.nextLine().trim());
                        System.out.print("Priority (NORMAL/SENIOR/EMERGENCY): ");
                        Priority p = Priority.valueOf(sc.nextLine().trim().toUpperCase());
                        System.out.println(QueuePredictor.getSummary(people, sTime, counters, p));
                    } catch (Exception e) {
                        System.out.println("Error: " + e.getMessage());
                    }
                    break;

                case 2: // Generate Token
                    System.out.print("Name: ");
                    String name = sc.nextLine().trim();
                    System.out.print("Priority (NORMAL/SENIOR/EMERGENCY): ");
                    try {
                        Priority tp = Priority.valueOf(sc.nextLine().trim().toUpperCase());
                        tm.generateToken(name, tp);
                    } catch (IllegalArgumentException e) {
                        System.out.println("Invalid priority. Use NORMAL, SENIOR, or EMERGENCY.");
                    }
                    break;

                case 3: // Process
                    try {
                        tm.processNextToken();
                    } catch (Exception e) {
                        System.out.println(e.getMessage());
                    }
                    break;

                case 4: // Status
                    System.out.println(tm.getQueueStatus());
                    break;

                case 5: // Suggestions
                    System.out.print("People count: ");
                    try {
                        int pp = Integer.parseInt(sc.nextLine().trim());
                        int hour = java.time.LocalTime.now().getHour();
                        SuggestionEngine.printSuggestions(pp, hour, 3);
                    } catch (Exception e) {
                        System.out.println("Error: " + e.getMessage());
                    }
                    break;

                case 6: // Report
                    try {
                        String path = ReportGenerator.generateDailyReport(tm.getAllTokens(), 3, 4.0);
                        System.out.println("Report saved to: " + path);
                    } catch (Exception e) {
                        System.out.println("Report error: " + e.getMessage());
                    }
                    break;

                case 7:
                    running = false;
                    System.out.println("Goodbye!");
                    break;

                default:
                    System.out.println("Invalid option.");
            }
        }
        sc.close();
    }
}
