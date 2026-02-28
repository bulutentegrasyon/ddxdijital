/**
 * karsilastirma.js — Değerlendirme İlerleme Karşılaştırma Modülü
 * ================================================================
 * İki geçmiş değerlendirmeyi yan yana karşılaştırır.
 * Genel delta, radar grafiği, boyut çubukları ve soru tablosu.
 *
 * URL: karsilastirma.html?firma=1
 * Bağımlılıklar: data.js, utils.js, app.js, Chart.js
 */

'use strict';

/* ─── DURUM ─── */
let ksFirmaId    = null;
let ksCompany    = null;
let ksHistory    = [];
let ksSnapA      = null;
let ksSnapB      = null;
let ksRadarChart = null;
let ksFilter     = 'all';  // 'all' | 'up' | 'down' | 'same'

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initKarsilastirma() {
  ksFirmaId = getParamInt('firma', null);
  if (!ksFirmaId) { goToDashboard(); return; }

  ksCompany = getCompanyById(ksFirmaId);
  if (!ksCompany) { goToDashboard(); return; }

  ksHistory = getAssessmentHistory(ksFirmaId);

  if (ksHistory.length < 2) {
    alert('Karşılaştırma için en az 2 tamamlanmış değerlendirme gereklidir.');
    goToReport(ksFirmaId);
    return;
  }

  document.title = `İlerleme — ${ksCompany.name}`;
  $id('hdr-firm-name').textContent = ksCompany.name;
  $id('btn-back-report').href = `rapor.html?firma=${ksFirmaId}`;

  // Dropdown seçeneklerini oluştur
  renderDropdowns();

  // Varsayılan: ilk vs son
  $id('snap-a-select').value = '0';
  $id('snap-b-select').value = String(ksHistory.length - 1);
  ksSnapA = ksHistory[0];
  ksSnapB = ksHistory[ksHistory.length - 1];

  renderComparison();
}

/* ─── DROPDOWN ─── */

function renderDropdowns() {
  const opts = ksHistory.map((snap, i) =>
    `<option value="${i}">${escHtml(snap.label)} — ${formatDateTR(snap.date)}</option>`
  ).join('');
  $id('snap-a-select').innerHTML = opts;
  $id('snap-b-select').innerHTML = opts;
}

function onSnapChange() {
  const aIdx = parseInt($id('snap-a-select').value, 10);
  const bIdx = parseInt($id('snap-b-select').value, 10);

  if (aIdx === bIdx) {
    alert('Lütfen farklı iki değerlendirme seçin.');
    return;
  }

  ksSnapA = ksHistory[aIdx];
  ksSnapB = ksHistory[bIdx];
  renderComparison();
}

/* ═══════════════════════════════════════
   ANA RENDER
═══════════════════════════════════════ */

function renderComparison() {
  renderOverallDelta();
  renderRadar();
  renderDimProgress();
  renderQuestionDiff();
}

/* ─── GENEL DELTA ─── */

function renderOverallDelta() {
  const a = ksSnapA.scores.overall || 0;
  const b = ksSnapB.scores.overall || 0;
  const delta = b - a;
  const sign  = delta >= 0 ? '+' : '';
  const color = delta > 0.05 ? '#22c55e' : delta < -0.05 ? '#ef4444' : '#94a3b8';
  const arrow = delta > 0.05 ? '↑' : delta < -0.05 ? '↓' : '→';

  const aColor = getLevelColor(a);
  const bColor = getLevelColor(b);

  $id('overall-a-val').textContent   = fmtScore(a);
  $id('overall-a-val').style.color   = aColor;
  $id('overall-a-label').textContent = getLevelLabel(a);
  $id('overall-a-date').textContent  = formatDateTR(ksSnapA.date);
  $id('overall-a-name').textContent  = ksSnapA.label;

  $id('overall-b-val').textContent   = fmtScore(b);
  $id('overall-b-val').style.color   = bColor;
  $id('overall-b-label').textContent = getLevelLabel(b);
  $id('overall-b-date').textContent  = formatDateTR(ksSnapB.date);
  $id('overall-b-name').textContent  = ksSnapB.label;

  const deltaEl = $id('overall-delta');
  deltaEl.textContent  = `${sign}${fmtScore(Math.abs(delta))} ${arrow}`;
  deltaEl.style.color  = color;
}

/* ─── RADAR GRAFİĞİ ─── */

function renderRadar() {
  const canvas = $id('ks-radar-chart');
  if (!canvas) return;

  if (ksRadarChart) {
    ksRadarChart.destroy();
    ksRadarChart = null;
  }

  const scoresA = DIMENSIONS.map(d => ksSnapA.scores[d.key] || 0);
  const scoresB = DIMENSIONS.map(d => ksSnapB.scores[d.key] || 0);
  const labels  = DIMENSIONS.map(d => d.label);

  ksRadarChart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label:                ksSnapA.label,
          data:                 scoresA,
          backgroundColor:      'rgba(239,68,68,0.08)',
          borderColor:          '#ef4444',
          pointBackgroundColor: '#ef4444',
          pointRadius:          4,
          borderDash:           [5, 4],
          borderWidth:          2
        },
        {
          label:                ksSnapB.label,
          data:                 scoresB,
          backgroundColor:      'rgba(59,130,246,0.12)',
          borderColor:          '#3b82f6',
          pointBackgroundColor: '#3b82f6',
          pointRadius:          4,
          borderWidth:          2
        }
      ]
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 4,
          ticks: {
            stepSize:        1,
            color:           '#64748b',
            font:            { size: 10, family: "'JetBrains Mono', monospace" },
            backdropColor:   'transparent'
          },
          grid:        { color: 'rgba(30,41,59,0.8)' },
          angleLines:  { color: 'rgba(30,41,59,0.8)' },
          pointLabels: { color: '#94a3b8', font: { size: 11 } }
        }
      },
      plugins: {
        legend: {
          display:  true,
          position: 'bottom',
          labels:   { color: '#94a3b8', padding: 20, font: { size: 12 } }
        },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${fmtScore(ctx.raw)}`
          }
        }
      }
    }
  });
}

/* ─── BOYUT BAZINDA İLERLEME ─── */

function renderDimProgress() {
  const container = $id('dim-progress-list');
  if (!container) return;

  container.innerHTML = DIMENSIONS.map(dim => {
    const a     = ksSnapA.scores[dim.key] || 0;
    const b     = ksSnapB.scores[dim.key] || 0;
    const delta = b - a;
    const sign  = delta >= 0 ? '+' : '';
    const color = delta > 0.05 ? '#22c55e' : delta < -0.05 ? '#ef4444' : '#94a3b8';
    const arrow = delta > 0.05 ? '↑' : delta < -0.05 ? '↓' : '→';
    const pctA  = ((a / 4) * 100).toFixed(1);
    const pctB  = ((b / 4) * 100).toFixed(1);

    return `
      <div class="dim-progress-card" style="--dim-color: ${dim.color}">
        <div class="dim-progress-header">
          <span class="dim-progress-icon">${dim.icon}</span>
          <span class="dim-progress-name">${escHtml(dim.label)}</span>
          <span class="dim-progress-delta" style="color:${color}">
            ${sign}${fmtScore(Math.abs(delta))} ${arrow}
          </span>
        </div>

        <div class="dim-score-row">
          <div class="dim-score-item">
            <span class="dim-score-num" style="color:${getLevelColor(a)}">${fmtScore(a)}</span>
            <span class="dim-score-tag">${escHtml(ksSnapA.label)}</span>
          </div>
          <div class="dim-score-mid-arrow">→</div>
          <div class="dim-score-item after">
            <span class="dim-score-num" style="color:${getLevelColor(b)}">${fmtScore(b)}</span>
            <span class="dim-score-tag">${escHtml(ksSnapB.label)}</span>
          </div>
        </div>

        <div class="dim-bar-wrap">
          <div class="dim-bar-row">
            <span class="dim-bar-row-label">${escHtml(ksSnapA.label.split('.')[0])}.</span>
            <div class="dim-bar-track">
              <div class="dim-bar-fill" style="width:${pctA}%;background:${dim.color};opacity:.45;"></div>
            </div>
          </div>
          <div class="dim-bar-row">
            <span class="dim-bar-row-label">${escHtml(ksSnapB.label.split('.')[0])}.</span>
            <div class="dim-bar-track">
              <div class="dim-bar-fill" style="width:${pctB}%;background:${dim.color};"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ─── SORU BAZINDA DEĞİŞİMLER ─── */

function renderQuestionDiff() {
  const tbody = $id('qdiff-tbody');
  if (!tbody) return;

  const rows = [];

  for (const dim of DIMENSIONS) {
    for (const q of (D3A_QUESTIONS[dim.key] || [])) {
      const levA = ksSnapA.answers[q.id] ?? null;
      const levB = ksSnapB.answers[q.id] ?? null;
      if (levA === null && levB === null) continue;

      const numA  = levA ?? 0;
      const numB  = levB ?? 0;
      const delta = numB - numA;

      // Filtre uygula
      if (ksFilter === 'up'   && delta <= 0) continue;
      if (ksFilter === 'down' && delta >= 0) continue;
      if (ksFilter === 'same' && delta !== 0) continue;

      const colorA  = levA !== null ? (LEVEL_COLORS[levA] || '#94a3b8') : '#334155';
      const colorB  = levB !== null ? (LEVEL_COLORS[levB] || '#94a3b8') : '#334155';
      const sign    = delta > 0 ? '+' : '';
      const diffCls = delta > 0 ? 'diff-up' : delta < 0 ? 'diff-down' : 'diff-same';
      const arrow   = delta > 0 ? '↑' : delta < 0 ? '↓' : '→';

      rows.push(`
        <tr>
          <td><span class="qdiff-dim-tag" title="${escHtml(dim.label)}">${dim.icon}</span></td>
          <td class="qdiff-q-text">${escHtml(q.text)}</td>
          <td>
            <span class="qlevel-badge" style="background:${colorA}22;color:${colorA}">
              ${levA ?? '—'}
            </span>
          </td>
          <td>
            <span class="qlevel-badge" style="background:${colorB}22;color:${colorB}">
              ${levB ?? '—'}
            </span>
          </td>
          <td><span class="${diffCls}">${sign}${delta} ${arrow}</span></td>
        </tr>
      `);
    }
  }

  tbody.innerHTML = rows.length > 0
    ? rows.join('')
    : `<tr><td colspan="5" class="text-center text-muted" style="padding:20px;">Gösterilecek değişim yok.</td></tr>`;

  // Satır sayacını güncelle
  const countEl = $id('qdiff-count');
  if (countEl) countEl.textContent = `${rows.length} soru`;
}

/* ─── FİLTRE ─── */

function setQdiffFilter(filter, btn) {
  ksFilter = filter;

  // Buton stillerini güncelle
  document.querySelectorAll('.qdiff-filter-btn').forEach(b => {
    b.classList.remove('active', 'active-up', 'active-down');
  });

  if (filter === 'up')   btn.classList.add('active-up');
  else if (filter === 'down') btn.classList.add('active-down');
  else btn.classList.add('active');

  renderQuestionDiff();
}

/* ─── PDF ─── */

function downloadProgressPDF() {
  const element  = $id('pdf-ks-content');
  const firmName = ksCompany ? ksCompany.name.replace(/[\s\/\\:*?"<>|]/g, '_') : 'Firma';
  const filename = `D3A_Ilerleme_${firmName}_${todayCompact()}.pdf`;

  const btn  = document.querySelector('[onclick="downloadProgressPDF()"]');
  const orig = btn?.textContent || '';
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Hazırlanıyor...'; }

  document.body.classList.add('pdf-mode');
  window.scrollTo(0, 0);

  setTimeout(() => {
    html2pdf().set({
      margin:      [8, 8, 8, 8],
      filename,
      image:       { type: 'jpeg', quality: 0.97 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, logging: false },
      jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:   { mode: 'css', before: '.page-break', avoid: '.dim-progress-card, .overall-progress-card, .ks-radar-wrap' }
    }).from(element).save().then(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    }).catch(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    });
  }, 400);
}

/* ─── YARDIMCI ─── */

function escHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   BAŞLANGIÇ
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', initKarsilastirma);
