/**
 * ============================================================
 *  simulation.js — Live Queue Visualization & Token System
 *  Smart Queue Prediction System
 * ============================================================
 */

/* ===== QUEUE CANVAS SIMULATION ===== */

const SimConfig = {
  personRadius: 10,
  counterWidth: 60,
  counterHeight: 40,
  laneGap: 16,
  animSpeed: 0.8,
  colors: {
    person: '#00e5ff',
    personServing: '#00e676',
    personEmergency: '#ff1744',
    personSenior: '#ffab00',
    counter: '#7c4dff',
    counterActive: '#00e676',
    lane: 'rgba(255,255,255,0.04)',
    text: '#e8eaed',
  }
};

let simAnimFrame = null;
let simPersons = [];

/**
 * Initialize and start the queue simulation on canvas.
 */
function startSimulation() {
  const canvas = document.getElementById('queueCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Set canvas size to match container
  const wrap = canvas.parentElement;
  canvas.width = wrap.clientWidth;
  canvas.height = 280;

  const { people, counters } = QueueState;
  const cw = canvas.width;
  const ch = canvas.height;

  // Cancel previous animation
  if (simAnimFrame) cancelAnimationFrame(simAnimFrame);

  // Build persons array
  simPersons = [];
  const maxDisplay = Math.min(people, 40); // Cap visual persons at 40
  const laneHeight = ch / Math.max(counters, 1);

  for (let i = 0; i < maxDisplay; i++) {
    const assignedCounter = i % counters;
    const posInLane = Math.floor(i / counters);
    simPersons.push({
      x: cw - 80 - posInLane * 32 + Math.random() * 4,
      y: laneHeight * assignedCounter + laneHeight / 2,
      targetX: SimConfig.counterWidth + 40,
      speed: SimConfig.animSpeed + Math.random() * 0.4,
      counter: assignedCounter,
      radius: SimConfig.personRadius,
      serving: false,
      color: SimConfig.colors.person,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  // Mark first person per counter as "serving"
  const firstPerCounter = {};
  simPersons.forEach(p => {
    if (!firstPerCounter[p.counter]) {
      firstPerCounter[p.counter] = p;
      p.serving = true;
      p.color = SimConfig.colors.personServing;
      p.targetX = SimConfig.counterWidth + 20;
    }
  });

  // Animation loop
  let frameCount = 0;
  function render() {
    ctx.clearRect(0, 0, cw, ch);
    frameCount++;

    // Draw counter lanes
    for (let c = 0; c < counters; c++) {
      const y = laneHeight * c;
      // Lane background
      ctx.fillStyle = SimConfig.colors.lane;
      ctx.fillRect(0, y + 4, cw, laneHeight - 8);

      // Counter box
      const counterY = y + laneHeight / 2 - SimConfig.counterHeight / 2;
      ctx.fillStyle = SimConfig.colors.counter;
      ctx.strokeStyle = 'rgba(124,77,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(10, counterY, SimConfig.counterWidth, SimConfig.counterHeight, 8);
      ctx.fill();
      ctx.stroke();

      // Counter label
      ctx.fillStyle = '#fff';
      ctx.font = '11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`C${c + 1}`, 10 + SimConfig.counterWidth / 2, y + laneHeight / 2);

      // Speed indicator
      const speed = QueueState.counterSpeeds[c] || 1;
      const speedLabel = speed < 0.85 ? '⚡ Fast' : speed > 1.15 ? '🐢 Slow' : '● Normal';
      ctx.fillStyle = speed < 0.85 ? '#00e676' : speed > 1.15 ? '#ff6d00' : '#9aa0a6';
      ctx.font = '9px Inter, sans-serif';
      ctx.fillText(speedLabel, 10 + SimConfig.counterWidth / 2, y + laneHeight / 2 + 22);
    }

    // Draw and move persons
    simPersons.forEach(p => {
      // Gentle bob animation
      const bob = Math.sin(frameCount * 0.05 + p.bobPhase) * 3;

      // Move towards target
      if (p.x > p.targetX) {
        p.x -= p.speed;
      }

      // Draw person circle
      ctx.beginPath();
      ctx.arc(p.x, p.y + bob, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Glow effect for serving person
      if (p.serving) {
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, p.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0,230,118,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Person icon (simple face)
      ctx.fillStyle = '#0a0a1a';
      ctx.beginPath();
      ctx.arc(p.x - 3, p.y + bob - 2, 1.5, 0, Math.PI * 2);
      ctx.arc(p.x + 3, p.y + bob - 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Queue count overlay
    ctx.fillStyle = 'rgba(0,229,255,0.8)';
    ctx.font = '12px Orbitron, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Queue: ${people} people | ${counters} counters`, cw - 16, 20);

    simAnimFrame = requestAnimationFrame(render);
  }

  render();
}

/* ===== TOKEN MANAGEMENT ===== */

/**
 * Generate a new token with given priority.
 */
function generateToken(priority = 'normal') {
  QueueState.tokenCounter++;
  const tokenNum = String(QueueState.tokenCounter).padStart(4, '0');
  const token = {
    id: `TKN-${tokenNum}`,
    number: QueueState.tokenCounter,
    priority: priority,
    status: 'waiting', // waiting, serving, completed
    createdAt: new Date(),
    estimatedWait: QueueState.waitTime,
    position: QueueState.tokens.filter(t => t.status === 'waiting').length + 1,
  };

  // Emergency tokens go to front
  if (priority === 'emergency') {
    const firstWaiting = QueueState.tokens.findIndex(t => t.status === 'waiting');
    if (firstWaiting >= 0) {
      QueueState.tokens.splice(firstWaiting, 0, token);
    } else {
      QueueState.tokens.push(token);
    }
  } else {
    QueueState.tokens.push(token);
  }

  recalcPositions();
  renderTokens();
  return token;
}

/**
 * Process the next token in queue.
 */
function processNextToken() {
  // Find first waiting token (emergency first)
  const emergIdx = QueueState.tokens.findIndex(t => t.status === 'waiting' && t.priority === 'emergency');
  const nextIdx = emergIdx >= 0 ? emergIdx : QueueState.tokens.findIndex(t => t.status === 'waiting');

  if (nextIdx < 0) return null;

  // Mark any currently serving as completed
  QueueState.tokens.forEach(t => {
    if (t.status === 'serving') {
      t.status = 'completed';
      QueueState.totalServed++;
      QueueState.totalWaitAccum += t.estimatedWait;
    }
  });

  QueueState.tokens[nextIdx].status = 'serving';
  recalcPositions();
  renderTokens();
  if (typeof updateReportStats === 'function') updateReportStats();
  return QueueState.tokens[nextIdx];
}

/**
 * Recalculate positions for waiting tokens.
 */
function recalcPositions() {
  let pos = 1;
  QueueState.tokens.forEach(t => {
    if (t.status === 'waiting') {
      t.position = pos++;
      t.estimatedWait = t.position * QueueState.serviceTime / Math.max(1, QueueState.counters);
    }
  });
}

/**
 * Render all tokens to DOM.
 */
function renderTokens() {
  const container = document.getElementById('tokenDisplay');
  if (!container) return;
  container.innerHTML = '';

  // Show most recent 20 tokens
  const visible = QueueState.tokens.slice(-20);

  visible.forEach(token => {
    const card = document.createElement('div');
    card.className = 'token-card';
    card.style.animationDelay = '0s';

    const statusEmoji = token.status === 'waiting' ? '⏳' :
                        token.status === 'serving' ? '▶️' : '✅';

    const statusText = token.status === 'waiting' ? `Position #${token.position}` :
                       token.status === 'serving' ? 'Now Serving' : 'Completed';

    card.innerHTML = `
      <div class="token-card__number">${token.id}</div>
      <span class="token-card__priority token-card__priority--${token.priority}">
        ${token.priority === 'emergency' ? '🚨' : token.priority === 'senior' ? '👴' : '👤'} ${token.priority}
      </span>
      <div class="token-card__status">${statusEmoji} ${statusText}</div>
      ${token.status === 'waiting' ? `<div class="token-card__countdown">~${token.estimatedWait.toFixed(1)} min wait</div>` : ''}
    `;

    // Highlight serving token
    if (token.status === 'serving') {
      card.style.borderColor = 'var(--accent-green)';
      card.style.boxShadow = '0 0 20px rgba(0,230,118,0.15)';
    } else if (token.status === 'completed') {
      card.style.opacity = '0.5';
    }

    container.appendChild(card);
  });
}

/* ===== TOKEN EVENT LISTENERS ===== */

document.addEventListener('DOMContentLoaded', () => {
  const btnGen = document.getElementById('btnGenToken');
  const btnEmerg = document.getElementById('btnEmergencyToken');
  const btnProcess = document.getElementById('btnProcessToken');

  if (btnGen) btnGen.addEventListener('click', () => {
    const priority = document.getElementById('priorityLevel').value;
    generateToken(priority);
  });

  if (btnEmerg) btnEmerg.addEventListener('click', () => {
    generateToken('emergency');
  });

  if (btnProcess) btnProcess.addEventListener('click', () => {
    processNextToken();
  });

  // Handle canvas resize
  window.addEventListener('resize', () => {
    if (typeof startSimulation === 'function') startSimulation();
    if (typeof drawTrendChart === 'function') drawTrendChart();
  });
});
