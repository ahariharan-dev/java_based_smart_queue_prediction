/**
 * ============================================================
 *  suggestions.js — Smart Suggestion & Recommendation Engine
 *  Smart Queue Prediction System
 * ============================================================
 */

/* ===== SUGGESTION TEMPLATES ===== */

const SUGGESTION_TEMPLATES = {
  // Time-based suggestions
  timeBased: [
    { condition: h => h >= 7 && h < 9, icon: '🌅', text: 'Early morning rush detected. Consider visiting after 10 AM for shorter queues.' },
    { condition: h => h >= 11 && h < 14, icon: '🍽️', text: 'High crowd expected near lunch hours (11 AM–2 PM). Plan your visit before or after.' },
    { condition: h => h >= 15 && h < 17, icon: '☀️', text: 'Visit after 3 PM for shorter queues — afternoon lull period active.' },
    { condition: h => h >= 17 && h < 19, icon: '🌆', text: 'Evening rush starting. Expect 20–30% longer wait times compared to mid-afternoon.' },
    { condition: h => h >= 9 && h < 11, icon: '⏰', text: 'Mid-morning is a sweet spot! Queue lengths are typically 40% shorter now.' },
    { condition: h => h >= 14 && h < 15, icon: '😴', text: 'Post-lunch hour — ideal time for quick service. Queues are naturally shorter.' },
    { condition: h => h >= 19 || h < 7, icon: '🌙', text: 'Off-peak hours active. Minimal wait time expected at most service points.' },
  ],

  // Crowd-based suggestions
  crowdBased: [
    { condition: l => l === 'critical', icon: '🚨', text: 'CRITICAL crowd density detected! Strongly recommend postponing non-urgent visits.' },
    { condition: l => l === 'critical', icon: '⏰', text: 'Current wait exceeds 45 min. Try alternative branch locations if available.' },
    { condition: l => l === 'high', icon: '⚠️', text: 'High crowd detected. Your wait may be 2x longer than average. Consider off-peak hours.' },
    { condition: l => l === 'high', icon: '📱', text: 'Pro tip: Use mobile check-in or online booking to skip physical queue if available.' },
    { condition: l => l === 'medium', icon: '📊', text: 'Moderate crowd. Expected wait is within normal range. Good time to join the queue.' },
    { condition: l => l === 'low', icon: '🎉', text: 'Low crowd — excellent time for service! Minimal to no waiting expected.' },
    { condition: l => l === 'low', icon: '⚡', text: 'Fast-track opportunity! Queue is nearly empty. Walk in now for instant service.' },
  ],

  // Counter-based suggestions
  counterBased: [
    { condition: (f, speeds) => speeds.length > 1, icon: '🏁', text: null }, // Dynamic text set below
    { condition: (f, speeds) => speeds.some(s => s > 1.2), icon: '🐢', text: 'Some counters are processing slowly. Avoid counters with high speed factors.' },
    { condition: (f, speeds) => speeds.length < 3 && QueueState.people > 15, icon: '🔧', text: 'Insufficient counters for current crowd. Additional counters recommended.' },
  ],

  // Priority-based suggestions
  priorityBased: [
    { condition: p => p === 'emergency', icon: '🚑', text: 'Emergency users may use priority access. You will be served immediately.' },
    { condition: p => p === 'senior', icon: '👴', text: 'Senior citizen priority active. Your estimated wait time has been reduced by 40%.' },
    { condition: p => p === 'normal', icon: '💡', text: 'Tip: If you qualify for senior or emergency priority, select the appropriate level for faster service.' },
  ],

  // General smart tips
  general: [
    { icon: '📋', text: 'Keep your documents/ID ready to speed up service when your turn arrives.' },
    { icon: '🪑', text: 'Recommended waiting area available. Check for seating near the display board.' },
    { icon: '🔔', text: 'Enable notifications to get alerts when your token number is approaching.' },
    { icon: '📊', text: 'Queue analytics show Tuesdays and Thursdays typically have 25% shorter wait times.' },
    { icon: '💧', text: 'Stay hydrated! Long waits can be tiring. Take care of yourself.' },
    { icon: '🔄', text: 'Service counters rotate staff every 2 hours. Speed may vary after shift changes.' },
  ],
};

/**
 * Generate contextual suggestions based on current queue state.
 * Returns an array of { icon, text } objects.
 */
function generateSuggestions() {
  const suggestions = [];
  const hour = new Date().getHours();
  const { crowdLevel, priority, counterSpeeds } = QueueState;
  const fastest = QueueState.fastestCounter;

  // Time-based suggestions (pick matching ones)
  SUGGESTION_TEMPLATES.timeBased.forEach(s => {
    if (s.condition(hour)) suggestions.push({ icon: s.icon, text: s.text });
  });

  // Crowd-based suggestions (pick matching ones)
  SUGGESTION_TEMPLATES.crowdBased.forEach(s => {
    if (s.condition(crowdLevel)) suggestions.push({ icon: s.icon, text: s.text });
  });

  // Counter-based suggestions
  if (counterSpeeds.length > 1) {
    suggestions.push({
      icon: '🏁',
      text: `Counter ${fastest} is processing fastest (speed factor: ${counterSpeeds[fastest - 1]}x). Switch to this counter if possible.`
    });
  }
  SUGGESTION_TEMPLATES.counterBased.forEach(s => {
    if (s.text && s.condition(fastest, counterSpeeds)) {
      suggestions.push({ icon: s.icon, text: s.text });
    }
  });

  // Priority-based suggestions
  SUGGESTION_TEMPLATES.priorityBased.forEach(s => {
    if (s.condition(priority)) suggestions.push({ icon: s.icon, text: s.text });
  });

  // Add 1-2 general tips
  const shuffled = [...SUGGESTION_TEMPLATES.general].sort(() => Math.random() - 0.5);
  suggestions.push(shuffled[0]);
  if (suggestions.length < 5) suggestions.push(shuffled[1]);

  // Deduplicate and cap at 6
  const seen = new Set();
  return suggestions.filter(s => {
    if (seen.has(s.text)) return false;
    seen.add(s.text);
    return true;
  }).slice(0, 6);
}

/**
 * Update the suggestions section in the DOM.
 */
function updateSuggestions() {
  const container = document.getElementById('suggestionList');
  if (!container) return;

  const suggestions = generateSuggestions();
  container.innerHTML = '';

  suggestions.forEach((s, i) => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    item.style.animationDelay = `${i * 0.1}s`;
    item.innerHTML = `
      <span class="suggestion-item__icon">${s.icon}</span>
      <span class="suggestion-item__text">${s.text}</span>
    `;
    container.appendChild(item);
  });
}
