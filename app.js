/**
 * ============================================================
 *  app.js — Core Calculation Engine & DOM Controller
 *  Smart Queue Prediction System
 * ============================================================
 */

/* ===== GLOBAL STATE ===== */
const QueueState = {
  people: 12,
  serviceTime: 4,
  counters: 3,
  priority: 'normal',
  // Calculated metrics
  waitTime: 0,
  crowdLevel: 'low',
  fastestCounter: 1,
  pressure: 0,
  frustration: 0,
  completionTime: '',
  // Counter simulation speeds (random per session)
  counterSpeeds: [],
  // History for trend tracking
  history: [],
  // Tokens
  tokens: [],
  tokenCounter: 0,
  // Report data
  totalServed: 0,
  totalWaitAccum: 0,
  peakCrowdHour: null,
  peakCrowdValue: 0,
  analysisCount: 0,
};

/* ===== PRIORITY MULTIPLIERS ===== */
const PRIORITY_MULTIPLIERS = {
  normal: 1.0,
  senior: 0.6,
  emergency: 0.1,
};

/* ===== CROWD THRESHOLDS ===== */
const CROWD_THRESHOLDS = {
  low: 10,
  medium: 25,
  high: 50,
  // anything above 50 = critical
};

/* ===== MOTIVATIONAL MESSAGES ===== */
const MOTIVATIONAL_MESSAGES = [
  { text: 'Patience is not the ability to wait, but the ability to keep a good attitude while waiting.', author: 'Joyce Meyer' },
  { text: 'Good things come to those who wait — and even better things come to those who use smart queues!', author: 'Queue Wisdom' },
  { text: 'Every minute of waiting brings you one minute closer to being served.', author: 'Optimist' },
  { text: 'The two most powerful warriors are patience and time.', author: 'Leo Tolstoy' },
  { text: 'Waiting is a sign of true love and patience. Anyone can say I love you, but not everyone can wait.', author: 'Unknown' },
  { text: 'Your turn is coming. Stay calm and stay in line.', author: 'Queue Bot' },
  { text: 'Smart queues reduce wait times by up to 40%. You\'re in the right place!', author: 'Queue Stats' },
  { text: 'In the waiting, life happens. Enjoy the moment.', author: 'Mindfulness' },
  { text: 'A smooth sea never made a skilled sailor. A short queue never made a patient person.', author: 'Adapted Proverb' },
  { text: 'Did you know? The average person spends 5 years of their life waiting in lines.', author: 'Fun Fact' },
  { text: 'Take a deep breath. Your token number will be called soon.', author: 'Queue Zen' },
  { text: 'Use this time to plan your next task. Productive waiting is smart waiting!', author: 'Productivity Tip' },
  { text: 'The best things in life are worth waiting for.', author: 'Classic Wisdom' },
  { text: 'Pro tip: Off-peak hours can save you up to 70% of your waiting time.', author: 'Smart Queue AI' },
  { text: 'You are 3x more likely to be served faster during non-rush hours.', author: 'Queue Analytics' },
];

/* ===== CALCULATION FUNCTIONS ===== */

/**
 * Calculate estimated waiting time in minutes.
 * Formula: (people * serviceTime) / counters * priorityMultiplier
 */
function calculateWaitingTime(people, serviceTime, counters, priority) {
  if (counters <= 0) return Infinity;
  const multiplier = PRIORITY_MULTIPLIERS[priority] || 1.0;
  const rawWait = (people * serviceTime) / counters;
  return Math.max(0, rawWait * multiplier);
}

/**
 * Determine crowd intensity level based on people count.
 */
function getCrowdIntensity(people) {
  if (people <= CROWD_THRESHOLDS.low) return 'low';
  if (people <= CROWD_THRESHOLDS.medium) return 'medium';
  if (people <= CROWD_THRESHOLDS.high) return 'high';
  return 'critical';
}

/**
 * Simulate counter speeds and find fastest one.
 * Each counter gets a randomized speed factor on init.
 */
function initCounterSpeeds(numCounters) {
  QueueState.counterSpeeds = [];
  for (let i = 0; i < numCounters; i++) {
    // Speed factor: lower = faster. Range [0.6, 1.4]
    QueueState.counterSpeeds.push(+(0.6 + Math.random() * 0.8).toFixed(2));
  }
}

function getFastestCounter() {
  if (QueueState.counterSpeeds.length === 0) return 1;
  let fastest = 0;
  for (let i = 1; i < QueueState.counterSpeeds.length; i++) {
    if (QueueState.counterSpeeds[i] < QueueState.counterSpeeds[fastest]) {
      fastest = i;
    }
  }
  return fastest + 1; // 1-indexed
}

/**
 * Queue pressure: 0–100 scale.
 * Based on ratio of people to counters.
 */
function getQueuePressure(people, counters) {
  if (counters <= 0) return 100;
  const ratio = people / counters;
  // ratio of 0 = 0%, ratio of 20+ = 100%
  return Math.min(100, Math.round((ratio / 20) * 100));
}

/**
 * Frustration score: 0–10.
 * Composite of wait time and crowd level.
 */
function getFrustrationScore(waitTime, crowdLevel) {
  const crowdWeights = { low: 0, medium: 1.5, high: 3.5, critical: 5 };
  const waitComponent = Math.min(5, (waitTime / 60) * 5); // max 5 from wait
  const crowdComponent = crowdWeights[crowdLevel] || 0;   // max 5 from crowd
  return Math.min(10, +(waitComponent + crowdComponent).toFixed(1));
}

/**
 * Calculate expected completion timestamp.
 */
function getCompletionTime(waitMinutes) {
  const now = new Date();
  now.setMinutes(now.getMinutes() + Math.ceil(waitMinutes));
  return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

/* ===== DOM HELPERS ===== */

function $(id) { return document.getElementById(id); }

function animateValue(element, endVal, suffix = '', duration = 600) {
  const startVal = parseFloat(element.textContent) || 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = startVal + (endVal - startVal) * eased;
    element.textContent = (Number.isInteger(endVal) ? Math.round(current) : current.toFixed(1)) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ===== DASHBOARD UPDATE ===== */

function updateDashboard() {
  const { people, serviceTime, counters, priority } = QueueState;

  // Recalculate everything
  QueueState.waitTime = calculateWaitingTime(people, serviceTime, counters, priority);
  QueueState.crowdLevel = getCrowdIntensity(people);
  QueueState.fastestCounter = getFastestCounter();
  QueueState.pressure = getQueuePressure(people, counters);
  QueueState.frustration = getFrustrationScore(QueueState.waitTime, QueueState.crowdLevel);
  QueueState.completionTime = getCompletionTime(QueueState.waitTime);

  // ---- Update Waiting Time card ----
  animateValue($('valWait'), +QueueState.waitTime.toFixed(1), ' min');
  $('subWait').textContent = priority === 'emergency' ? '🚨 Priority access applied' :
                             priority === 'senior' ? '👴 Senior priority applied' :
                             'Standard queue';
  $('barWait').style.width = Math.min(100, (QueueState.waitTime / 120) * 100) + '%';

  // ---- Update Crowd Intensity card ----
  const crowdLabels = { low: 'Low 🟢', medium: 'Medium 🟡', high: 'High 🟠', critical: 'Critical 🔴' };
  $('valCrowd').textContent = crowdLabels[QueueState.crowdLevel];
  $('subCrowd').textContent = `${people} people detected in queue`;

  // ---- Fastest Counter ----
  $('valCounter').textContent = `Counter ${QueueState.fastestCounter}`;
  const speed = QueueState.counterSpeeds[QueueState.fastestCounter - 1];
  $('subCounter').textContent = `Speed factor: ${speed}x — Recommended!`;

  // ---- Queue Pressure ----
  animateValue($('valPressure'), QueueState.pressure, '%');
  $('subPressure').textContent = QueueState.pressure > 80 ? '⚠️ Critical pressure!' :
                                 QueueState.pressure > 50 ? '⚡ Elevated pressure' :
                                 '✅ Manageable load';
  $('barPressure').style.width = QueueState.pressure + '%';

  // ---- Frustration Score ----
  animateValue($('valFrustration'), QueueState.frustration, ' / 10');
  const fruLabel = QueueState.frustration > 7 ? '😡 Very frustrated' :
                   QueueState.frustration > 4 ? '😟 Moderately frustrated' :
                   '😊 Comfortable';
  $('subFrustration').textContent = fruLabel;
  $('barFrustration').style.width = (QueueState.frustration / 10) * 100 + '%';

  // ---- Completion Time ----
  $('valCompletion').textContent = QueueState.completionTime;
  $('subCompletion').textContent = `~${Math.ceil(QueueState.waitTime)} min from now`;

  // ---- Crowd Status Bar ----
  document.querySelectorAll('.crowd-bar__segment').forEach(seg => {
    seg.classList.toggle('active', seg.dataset.level === QueueState.crowdLevel);
  });

  // ---- Track history for trends ----
  QueueState.history.push({
    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    people,
    waitTime: +QueueState.waitTime.toFixed(1),
    pressure: QueueState.pressure,
    timestamp: Date.now(),
  });
  // Keep last 20 data points
  if (QueueState.history.length > 20) QueueState.history.shift();

  // Track peak crowd
  QueueState.analysisCount++;
  if (people > QueueState.peakCrowdValue) {
    QueueState.peakCrowdValue = people;
    QueueState.peakCrowdHour = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  // ---- Update suggestions ----
  if (typeof updateSuggestions === 'function') updateSuggestions();

  // ---- Update trend chart ----
  if (typeof drawTrendChart === 'function') drawTrendChart();

  // ---- Update simulation ----
  if (typeof startSimulation === 'function') startSimulation();

  // ---- Update report stats ----
  if (typeof updateReportStats === 'function') updateReportStats();
}

/* ===== EVENT LISTENERS ===== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize counter speeds
  initCounterSpeeds(QueueState.counters);

  // Live clock
  function updateClock() {
    $('liveClock').textContent = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
    });
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Motivational message rotator
  let msgIndex = 0;
  function rotateMotto() {
    const msg = MOTIVATIONAL_MESSAGES[msgIndex % MOTIVATIONAL_MESSAGES.length];
    const el = $('motivationalText');
    el.style.opacity = '0';
    setTimeout(() => {
      el.innerHTML = `<span>"</span>${msg.text}<span>"</span> — ${msg.author}`;
      el.style.opacity = '1';
    }, 500);
    msgIndex++;
  }
  setInterval(rotateMotto, 8000);

  // Read inputs
  function readInputs() {
    QueueState.people = Math.max(0, parseInt($('peopleCount').value) || 0);
    QueueState.serviceTime = Math.max(0.5, parseFloat($('serviceTime').value) || 1);
    QueueState.counters = Math.max(1, parseInt($('counterCount').value) || 1);
    QueueState.priority = $('priorityLevel').value;
  }

  // Calculate button
  $('btnCalculate').addEventListener('click', () => {
    readInputs();
    // Re-init counter speeds if counter count changed
    if (QueueState.counterSpeeds.length !== QueueState.counters) {
      initCounterSpeeds(QueueState.counters);
    }
    updateDashboard();
  });

  // Real-time updates on input change
  ['peopleCount', 'serviceTime', 'counterCount', 'priorityLevel'].forEach(id => {
    $(id).addEventListener('input', () => {
      readInputs();
      if (QueueState.counterSpeeds.length !== QueueState.counters) {
        initCounterSpeeds(QueueState.counters);
      }
      updateDashboard();
    });
  });

  // Reset button
  $('btnReset').addEventListener('click', () => {
    $('peopleCount').value = 0;
    $('serviceTime').value = 4;
    $('counterCount').value = 3;
    $('priorityLevel').value = 'normal';
    QueueState.people = 0;
    QueueState.serviceTime = 4;
    QueueState.counters = 3;
    QueueState.priority = 'normal';
    QueueState.tokens = [];
    QueueState.tokenCounter = 0;
    QueueState.history = [];
    QueueState.totalServed = 0;
    QueueState.totalWaitAccum = 0;
    QueueState.peakCrowdHour = null;
    QueueState.peakCrowdValue = 0;
    QueueState.analysisCount = 0;
    initCounterSpeeds(3);
    updateDashboard();
    $('tokenDisplay').innerHTML = '';
    $('valWait').textContent = '-- min';
    $('valCrowd').textContent = '--';
    $('valCounter').textContent = '--';
    $('valPressure').textContent = '--';
    $('valFrustration').textContent = '--';
    $('valCompletion').textContent = '--:--';
  });

  // Restart button
  $('btnRestart').addEventListener('click', () => {
    initCounterSpeeds(QueueState.counters);
    QueueState.history = [];
    updateDashboard();
  });

  // Initial calculation
  updateDashboard();
});
