# ⚡ Smart Queue Prediction System

An intelligent, AI-powered queue management and crowd prediction dashboard that solves real-world waiting-time problems in hospitals, banks, canteens, libraries, railway counters, and public offices.

## ✨ Features

### Frontend Dashboard
- **Real-time Queue Metrics** — Estimated wait time, crowd intensity, queue pressure, frustration score
- **Live Queue Simulation** — Animated canvas visualization of people flowing through counters
- **Token Management** — Generate, process, and track tokens with priority support
- **Smart Suggestions** — Context-aware tips based on time, crowd, and counter performance
- **Trend Analysis** — Visual chart tracking queue metrics over time
- **Daily Reports** — Downloadable text reports with full statistics
- **Crowd Indicators** — Color-coded status: 🟢 Low | 🟡 Medium | 🟠 High | 🔴 Critical
- **Motivational Messages** — Rotating quotes to keep waiting pleasant

### Core Java Module
- **QueuePredictor** — Waiting time, crowd intensity, pressure, frustration calculations
- **TokenManager** — Priority-based token queue using `PriorityQueue`
- **SuggestionEngine** — Smart recommendations engine
- **ReportGenerator** — File-based daily report generation
- **OOP Concepts** — Enums, Comparable, encapsulation, exception handling

## 🚀 Quick Start

### Frontend (GitHub Pages Ready)
```bash
# Simply open in browser
open index.html

# Or serve locally
npx serve .
```

### Java Module
```bash
cd java
javac *.java
java Main
```

## 📁 Project Structure
```
smart queue/
├── index.html          # Main dashboard
├── styles.css          # Dark theme + glassmorphism
├── app.js              # Core calculation engine
├── simulation.js       # Canvas animation + tokens
├── suggestions.js      # Smart recommendation engine
├── reports.js          # Trend chart + report downloads
├── README.md
└── java/
    ├── QueueEntry.java
    ├── QueuePredictor.java
    ├── TokenManager.java
    ├── SuggestionEngine.java
    ├── ReportGenerator.java
    └── Main.java
```

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend Logic**: Core Java (JDK 8+)
- **Design**: Glassmorphism, CSS Grid, Canvas API
- **No Database**: All processing is client-side / in-memory

## 📄 License
MIT License — Built with ❤️ for smarter waiting.
