/**
 * ============================================================
 *  reports.js — Trend Analysis & Daily Report Generation
 *  Smart Queue Prediction System
 * ============================================================
 */

/* ===== TREND CHART (Canvas-based line chart) ===== */

/**
 * Draw a simple line chart showing queue trends over time.
 */
function drawTrendChart() {
  const canvas = document.getElementById('trendCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const wrap = canvas.parentElement;
  canvas.width = wrap.clientWidth;
  canvas.height = 200;

  const cw = canvas.width;
  const ch = canvas.height;
  const padding = { top: 30, right: 20, bottom: 40, left: 50 };
  const drawW = cw - padding.left - padding.right;
  const drawH = ch - padding.top - padding.bottom;

  const data = QueueState.history;

  // Clear canvas
  ctx.clearRect(0, 0, cw, ch);

  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 0, cw, ch);

  if (data.length < 2) {
    // Show placeholder message
    ctx.fillStyle = '#5f6368';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📊 Analyze queue multiple times to see trends', cw / 2, ch / 2);
    return;
  }

  // Find data ranges
  const maxWait = Math.max(...data.map(d => d.waitTime), 10);
  const maxPressure = 100;

  // Draw grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (drawH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(cw - padding.right, y);
    ctx.stroke();

    // Y-axis labels
    ctx.fillStyle = '#5f6368';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const val = Math.round(maxWait - (maxWait / 4) * i);
    ctx.fillText(val + ' min', padding.left - 8, y);
  }

  // Draw wait time line (cyan)
  ctx.beginPath();
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  data.forEach((d, i) => {
    const x = padding.left + (drawW / (data.length - 1)) * i;
    const y = padding.top + drawH - (d.waitTime / maxWait) * drawH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Gradient fill under wait time line
  const gradient = ctx.createLinearGradient(0, padding.top, 0, ch - padding.bottom);
  gradient.addColorStop(0, 'rgba(0,229,255,0.15)');
  gradient.addColorStop(1, 'rgba(0,229,255,0)');
  ctx.lineTo(padding.left + drawW, ch - padding.bottom);
  ctx.lineTo(padding.left, ch - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Draw pressure line (violet)
  ctx.beginPath();
  ctx.strokeStyle = '#7c4dff';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  data.forEach((d, i) => {
    const x = padding.left + (drawW / (data.length - 1)) * i;
    const y = padding.top + drawH - (d.pressure / maxPressure) * drawH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Data points (dots) for wait time
  data.forEach((d, i) => {
    const x = padding.left + (drawW / (data.length - 1)) * i;
    const y = padding.top + drawH - (d.waitTime / maxWait) * drawH;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#00e5ff';
    ctx.fill();
    ctx.strokeStyle = '#0a0a1a';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // X-axis labels (show every other label if too many)
  ctx.fillStyle = '#5f6368';
  ctx.font = '9px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const labelEvery = data.length > 10 ? 3 : data.length > 6 ? 2 : 1;
  data.forEach((d, i) => {
    if (i % labelEvery !== 0 && i !== data.length - 1) return;
    const x = padding.left + (drawW / (data.length - 1)) * i;
    ctx.fillText(d.time, x, ch - padding.bottom + 8);
  });

  // Legend
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'left';
  // Wait time legend
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(padding.left, 8, 16, 3);
  ctx.fillStyle = '#9aa0a6';
  ctx.fillText('Wait Time', padding.left + 22, 5);
  // Pressure legend
  ctx.fillStyle = '#7c4dff';
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(padding.left + 110, 10);
  ctx.lineTo(padding.left + 126, 10);
  ctx.strokeStyle = '#7c4dff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#9aa0a6';
  ctx.fillText('Pressure', padding.left + 132, 5);
}

/* ===== REPORT STATS UPDATE ===== */

/**
 * Update the daily report statistics cards.
 */
function updateReportStats() {
  const rptServed = document.getElementById('rptTotalServed');
  const rptAvgWait = document.getElementById('rptAvgWait');
  const rptPeakHour = document.getElementById('rptPeakHour');
  const rptEfficiency = document.getElementById('rptEfficiency');

  if (rptServed) rptServed.textContent = QueueState.totalServed;

  if (rptAvgWait) {
    const avg = QueueState.totalServed > 0
      ? (QueueState.totalWaitAccum / QueueState.totalServed).toFixed(1)
      : QueueState.waitTime.toFixed(1);
    rptAvgWait.textContent = avg + ' min';
  }

  if (rptPeakHour) {
    rptPeakHour.textContent = QueueState.peakCrowdHour || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  if (rptEfficiency) {
    // Efficiency = inverse of pressure, capped at 100
    const eff = Math.max(0, 100 - QueueState.pressure);
    rptEfficiency.textContent = eff + '%';
  }
}

/* ===== DOWNLOADABLE REPORT ===== */

/**
 * Generate and download a daily queue report as a text file.
 */
function downloadDailyReport() {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString('en-US');

  const avgWait = QueueState.totalServed > 0
    ? (QueueState.totalWaitAccum / QueueState.totalServed).toFixed(1)
    : QueueState.waitTime.toFixed(1);

  let report = '';
  report += '═══════════════════════════════════════════════════════\n';
  report += '         SMART QUEUE PREDICTION SYSTEM\n';
  report += '              DAILY QUEUE REPORT\n';
  report += '═══════════════════════════════════════════════════════\n\n';
  report += `Date        : ${dateStr}\n`;
  report += `Generated   : ${timeStr}\n\n`;
  report += '───────────────────────────────────────────────────────\n';
  report += '                 SUMMARY STATISTICS\n';
  report += '───────────────────────────────────────────────────────\n\n';
  report += `Total Tokens Generated  : ${QueueState.tokenCounter}\n`;
  report += `Total People Served     : ${QueueState.totalServed}\n`;
  report += `Average Waiting Time    : ${avgWait} minutes\n`;
  report += `Peak Crowd Hour         : ${QueueState.peakCrowdHour || 'N/A'}\n`;
  report += `Peak Crowd Count        : ${QueueState.peakCrowdValue} people\n`;
  report += `Active Counters         : ${QueueState.counters}\n`;
  report += `Queue Pressure (last)   : ${QueueState.pressure}%\n`;
  report += `Frustration Score (last): ${QueueState.frustration} / 10\n`;
  report += `Crowd Level (last)      : ${QueueState.crowdLevel.toUpperCase()}\n`;
  report += `System Efficiency       : ${Math.max(0, 100 - QueueState.pressure)}%\n\n`;

  report += '───────────────────────────────────────────────────────\n';
  report += '                 COUNTER PERFORMANCE\n';
  report += '───────────────────────────────────────────────────────\n\n';
  QueueState.counterSpeeds.forEach((speed, i) => {
    const rating = speed < 0.85 ? 'FAST ⚡' : speed > 1.15 ? 'SLOW 🐢' : 'NORMAL';
    report += `Counter ${i + 1}  : Speed Factor ${speed}x — ${rating}\n`;
  });
  report += `\nFastest Counter : Counter ${QueueState.fastestCounter}\n\n`;

  report += '───────────────────────────────────────────────────────\n';
  report += '                  TOKEN LOG\n';
  report += '───────────────────────────────────────────────────────\n\n';
  if (QueueState.tokens.length === 0) {
    report += 'No tokens generated during this session.\n';
  } else {
    report += 'Token ID     | Priority    | Status     | Est. Wait\n';
    report += '─────────────┼─────────────┼────────────┼──────────\n';
    QueueState.tokens.forEach(t => {
      const tid = t.id.padEnd(12);
      const pri = t.priority.padEnd(12);
      const st = t.status.padEnd(11);
      const wt = t.estimatedWait ? t.estimatedWait.toFixed(1) + ' min' : 'N/A';
      report += `${tid} | ${pri} | ${st} | ${wt}\n`;
    });
  }

  report += '\n───────────────────────────────────────────────────────\n';
  report += '                 TREND DATA\n';
  report += '───────────────────────────────────────────────────────\n\n';
  if (QueueState.history.length === 0) {
    report += 'No trend data recorded.\n';
  } else {
    report += 'Time      | People | Wait Time | Pressure\n';
    report += '──────────┼────────┼───────────┼─────────\n';
    QueueState.history.forEach(h => {
      report += `${h.time.padEnd(9)} | ${String(h.people).padEnd(6)} | ${String(h.waitTime + ' min').padEnd(9)} | ${h.pressure}%\n`;
    });
  }

  report += '\n═══════════════════════════════════════════════════════\n';
  report += '  Report generated by Smart Queue Prediction System\n';
  report += '═══════════════════════════════════════════════════════\n';

  // Download as text file using Blob API
  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `queue_report_${dateStr}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ===== EVENT LISTENERS ===== */

document.addEventListener('DOMContentLoaded', () => {
  const btnReport = document.getElementById('btnDownloadReport');
  if (btnReport) {
    btnReport.addEventListener('click', downloadDailyReport);
  }
});
