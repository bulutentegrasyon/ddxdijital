/**
 * analytics.js — Analiz Paneli İş Mantığı
 * ==========================================
 * Tüm firmaların verilerini özetler; radar, donut, boyut barları,
 * sektör dağılımı, leaderboard ve son aktiviteler gösterir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js, Chart.js
 */

'use strict';

/* ─── Chart örnekleri (yeniden oluşturmada destroy için) ─── */
let _radarChart   = null;
let _maturityChart = null;

/* ═══════════════════════════════════════
   VERİ HESAPLAMA
═══════════════════════════════════════ */

function computeAnalyticsData() {
  const companies  = getCompanies();
  const completed  = companies.filter(c => c.status === 'completed');
  const inProgress = companies.filter(c => c.status === 'in_progress');
  const newFirms   = companies.filter(c => c.status === 'new');

  /* Tamamlanan firmaların skorları */
  const completedWithScores = completed.map(c => {
    const answers = getAnswers(c.id);
    const scores  = calculateAllScores(answers);
    return { ...c, scores };
  });

  /* Boyut ortalamaları */
  const avgDimScores = {};
  for (const dim of DIMENSIONS) {
    avgDimScores[dim.key] = completedWithScores.length > 0
      ? completedWithScores.reduce((s, c) => s + (c.scores[dim.key] || 0), 0) / completedWithScores.length
      : 0;
  }
  avgDimScores.overall = completedWithScores.length > 0
    ? completedWithScores.reduce((s, c) => s + (c.scores.overall || 0), 0) / completedWithScores.length
    : 0;

  /* Olgunluk seviyesi dağılımı */
  const maturityCounts = [0, 0, 0, 0, 0];
  completedWithScores.forEach(c => {
    const lv = Math.round(Math.max(0, Math.min(4, c.scores.overall)));
    maturityCounts[lv]++;
  });

  /* Sektör dağılımı */
  const sectorMap = {};
  companies.forEach(c => {
    if (!c.sector) return;
    if (!sectorMap[c.sector]) sectorMap[c.sector] = 0;
    sectorMap[c.sector]++;
  });
  const sectors = Object.entries(sectorMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  /* Leaderboard (en yüksek skorlu 5 firma) */
  const leaderboard = [...completedWithScores]
    .sort((a, b) => b.scores.overall - a.scores.overall)
    .slice(0, 5);

  /* Son aktiviteler (tarih bazlı, en güncel önce) */
  const recent = [...companies]
    .filter(c => c.assessmentDate || c.status !== 'new')
    .sort((a, b) => {
      const da = a.assessmentDate ? new Date(a.assessmentDate) : new Date(0);
      const db = b.assessmentDate ? new Date(b.assessmentDate) : new Date(0);
      return db - da;
    })
    .slice(0, 6);

  return {
    total:        companies.length,
    completedCount: completed.length,
    inProgressCount: inProgress.length,
    newCount:     newFirms.length,
    avgDimScores,
    maturityCounts,
    sectors,
    leaderboard,
    recent
  };
}

/* ═══════════════════════════════════════
   KPI KARTLARI
═══════════════════════════════════════ */

function renderKPIs(d) {
  const safe = id => document.getElementById(id);

  const setTxt = (id, val) => { const el = safe(id); if (el) el.textContent = val; };

  setTxt('kpi-total',       d.total);
  setTxt('kpi-completed',   d.completedCount);
  setTxt('kpi-in-progress', d.inProgressCount);
  setTxt('kpi-avg-score',   d.completedCount > 0 ? fmtScore(d.avgDimScores.overall) : '—');
  setTxt('hdr-firm-count',  d.total);

  const lvEl = document.getElementById('kpi-avg-level');
  if (lvEl) {
    if (d.completedCount > 0) {
      lvEl.textContent = getLevelLabel(d.avgDimScores.overall);
      lvEl.style.color  = getLevelColor(d.avgDimScores.overall);
    } else {
      lvEl.textContent = '—';
    }
  }
}

/* ═══════════════════════════════════════
   RADAR CHART — Boyut Ortalamaları
═══════════════════════════════════════ */

function renderRadar(d) {
  const canvas = document.getElementById('radar-chart');
  if (!canvas) return;

  if (d.completedCount === 0) {
    canvas.parentElement.innerHTML =
      '<div class="chart-empty">Henüz tamamlanmış değerlendirme yok.<br>Firmalar tamamlandıkça boyut ortalamaları burada görünecek.</div>';
    return;
  }

  if (_radarChart) { _radarChart.destroy(); _radarChart = null; }

  const labels  = DIMENSIONS.map(dim => dim.shortLabel);
  const avgData = DIMENSIONS.map(dim => parseFloat((d.avgDimScores[dim.key] || 0).toFixed(2)));
  const trData  = DIMENSIONS.map(dim => TR_AVERAGES[dim.key]);

  _radarChart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: 'Ort. Skor',
          data: avgData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.13)',
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#1e3a5f',
          pointRadius: 4,
          borderWidth: 2
        },
        {
          label: 'TR KOBİ Ort.',
          data: trData,
          borderColor: '#64748b',
          backgroundColor: 'rgba(100,116,139,0.05)',
          pointBackgroundColor: '#64748b',
          pointRadius: 3,
          borderWidth: 1.5,
          borderDash: [5, 4]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        r: {
          min: 0,
          max: 4,
          ticks: {
            stepSize: 1,
            color: '#475569',
            font: { size: 10 },
            backdropColor: 'transparent'
          },
          grid:        { color: 'rgba(255,255,255,0.05)' },
          angleLines:  { color: 'rgba(255,255,255,0.05)' },
          pointLabels: { color: '#94a3b8', font: { size: 11, weight: '500' } }
        }
      },
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { size: 11 }, padding: 16, boxWidth: 12 }
        },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${ctx.formattedValue}`
          }
        }
      }
    }
  });
}

/* ═══════════════════════════════════════
   DONUT CHART — Olgunluk Dağılımı
═══════════════════════════════════════ */

function renderMaturity(d) {
  const canvas = document.getElementById('maturity-chart');
  if (!canvas) return;

  if (d.completedCount === 0) {
    canvas.parentElement.innerHTML =
      '<div class="chart-empty">Henüz tamamlanmış değerlendirme yok.</div>';
    return;
  }

  if (_maturityChart) { _maturityChart.destroy(); _maturityChart = null; }

  _maturityChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: LEVEL_LABELS,
      datasets: [{
        data: d.maturityCounts,
        backgroundColor: LEVEL_COLORS.map(c => c + 'bb'),
        borderColor:     LEVEL_COLORS,
        borderWidth: 1.5,
        hoverOffset: 5
      }]
    },
    options: {
      cutout: '68%',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.raw} firma`
          }
        }
      }
    }
  });

  /* Özel legend */
  const legendEl = document.getElementById('maturity-legend');
  if (legendEl) {
    legendEl.innerHTML = LEVEL_LABELS.map((label, i) => `
      <div class="ml-item">
        <span class="ml-dot" style="background:${LEVEL_COLORS[i]}"></span>
        <span class="ml-label">${LEVEL_EMOJIS[i]} ${label}</span>
        <span class="ml-count">${d.maturityCounts[i]}</span>
      </div>`).join('');
  }
}

/* ═══════════════════════════════════════
   BOYUT BARLAR — Ortalama Puanlar
═══════════════════════════════════════ */

function renderDimBars(d) {
  const container = document.getElementById('dim-bars');
  if (!container) return;

  if (d.completedCount === 0) {
    container.innerHTML =
      '<div class="chart-empty">Tamamlanan değerlendirme bulunmuyor.</div>';
    return;
  }

  const rows = DIMENSIONS.map(dim => {
    const score  = d.avgDimScores[dim.key] || 0;
    const pct    = parseFloat(((score / 4) * 100).toFixed(1));
    const trPct  = parseFloat(((TR_AVERAGES[dim.key] / 4) * 100).toFixed(1));
    const color  = dim.color;
    const level  = getLevelLabel(score);

    return `
      <div class="dim-bar-row">
        <div class="dim-bar-left">
          <span class="dim-bar-icon">${dim.icon}</span>
          <span class="dim-bar-name" title="${dim.label}">${dim.shortLabel}</span>
        </div>
        <div class="dim-bar-track">
          <div class="dim-bar-fill" style="width:${pct}%;background:${color}"></div>
          <div class="dim-bar-tr"   style="left:${trPct}%" title="TR KOBİ Ort: ${TR_AVERAGES[dim.key]}"></div>
        </div>
        <div class="dim-bar-right">
          <span class="dim-bar-score" style="color:${color}">${fmtScore(score)}</span>
          <span class="dim-bar-level">${level}</span>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = rows + `
    <div class="dim-bar-legend">
      <span class="dim-bar-tr-dot"></span>
      TR KOBİ Ortalaması referans çizgisi
    </div>`;
}

/* ═══════════════════════════════════════
   SEKTÖR DAĞILIMI
═══════════════════════════════════════ */

function renderSectors(d) {
  const container = document.getElementById('sector-list');
  if (!container) return;

  if (d.sectors.length === 0) {
    container.innerHTML = '<div class="chart-empty">Henüz firma eklenmemiş.</div>';
    return;
  }

  const maxCount = Math.max(...d.sectors.map(s => s.count));

  container.innerHTML = d.sectors.map(s => {
    const pct = Math.round((s.count / maxCount) * 100);
    return `
      <div class="sector-row">
        <span class="sector-name" title="${_esc(s.name)}">${_esc(s.name)}</span>
        <div class="sector-bar-wrap">
          <div class="sector-bar-fill" style="width:${pct}%"></div>
        </div>
        <span class="sector-count">${s.count}</span>
      </div>`;
  }).join('');
}

/* ═══════════════════════════════════════
   LEADERBOARD
═══════════════════════════════════════ */

function renderLeaderboard(d) {
  const container = document.getElementById('leaderboard');
  if (!container) return;

  if (d.leaderboard.length === 0) {
    container.innerHTML =
      '<div class="chart-empty">Henüz tamamlanmış değerlendirme yok.</div>';
    return;
  }

  const medals = ['🥇', '🥈', '🥉'];

  container.innerHTML = d.leaderboard.map((c, i) => {
    const score  = c.scores.overall;
    const color  = getLevelColor(score);
    const level  = getLevelLabel(score);
    const pct    = scoreToPercent(score);
    const rank   = medals[i] || `#${i + 1}`;

    return `
      <a href="rapor.html?firma=${c.id}" class="lb-row" title="${_esc(c.name)} raporunu görüntüle">
        <span class="lb-rank">${rank}</span>
        <div class="lb-info">
          <span class="lb-name">${_esc(c.name)}</span>
          <span class="lb-meta">${_esc(c.sector)} · ${_esc(c.city)}</span>
        </div>
        <div class="lb-score-wrap">
          <span class="lb-score" style="color:${color}">${fmtScore(score)}</span>
          <span class="lb-level" style="color:${color}">${level}</span>
        </div>
        <div class="lb-bar-wrap">
          <div class="lb-bar-fill" style="width:${pct}%;background:${color}"></div>
        </div>
      </a>`;
  }).join('');
}

/* ═══════════════════════════════════════
   SON DEĞERLENDİRMELER
═══════════════════════════════════════ */

function renderRecent(d) {
  const container = document.getElementById('recent-activity');
  if (!container) return;

  if (d.recent.length === 0) {
    container.innerHTML = '<div class="chart-empty">Henüz aktivite yok.</div>';
    return;
  }

  const statusDot = { completed: '#22c55e', in_progress: '#eab308', new: '#94a3b8' };

  container.innerHTML = d.recent.map(c => {
    const info = STATUS_LABELS[c.status] || STATUS_LABELS.new;
    const dot  = statusDot[c.status] || '#94a3b8';
    const href = c.status === 'completed'
      ? `rapor.html?firma=${c.id}`
      : `degerlendirme.html?firma=${c.id}&boyut=0`;

    return `
      <div class="ra-row">
        <div class="ra-left">
          <span class="ra-status-dot" style="background:${dot}"></span>
          <div class="ra-info">
            <a href="${href}" class="ra-name">${_esc(c.name)}</a>
            <span class="ra-sector">${_esc(c.sector)}</span>
          </div>
        </div>
        <div class="ra-right">
          <span class="badge ${info.cssClass}" style="font-size:0.67rem;padding:2px 7px">${info.icon} ${info.text}</span>
          <span class="ra-date">${formatDateTR(c.assessmentDate)}</span>
        </div>
      </div>`;
  }).join('');
}

/* ═══════════════════════════════════════
   YARDIMCI
═══════════════════════════════════════ */

function _esc(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initAnalytics() {
  const d = computeAnalyticsData();
  renderKPIs(d);
  renderRadar(d);
  renderMaturity(d);
  renderDimBars(d);
  renderSectors(d);
  renderLeaderboard(d);
  renderRecent(d);
}

document.addEventListener('DOMContentLoaded', initAnalytics);
