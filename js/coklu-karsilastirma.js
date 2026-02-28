/**
 * coklu-karsilastirma.js — Çoklu Firma Karşılaştırma Modülü
 * ===========================================================
 * Tamamlanmış firmaları yan yana karşılaştırır.
 * Radar grafiği, boyut tablosu ve genel puan sıralaması.
 *
 * URL: coklu-karsilastirma.html
 * Bağımlılıklar: data.js, utils.js, app.js, Chart.js
 */

'use strict';

/* ─── SABİTLER ─── */
const CK_MAX_FIRMS  = 6;
const CK_COLORS = [
  '#3b82f6', // mavi
  '#22c55e', // yeşil
  '#f59e0b', // amber
  '#ef4444', // kırmızı
  '#a855f7', // mor
  '#06b6d4'  // camgöbeği
];

/* ─── DURUM ─── */
let ckAllFirms    = [];   // tamamlanmış tüm firmalar (scores dahil)
let ckSelected    = [];   // seçili firma ID'leri (sıralı)
let ckRadarChart  = null;

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initCokluKarsilastirma() {
  const companies = getCompanies().filter(c => c.status === 'completed');

  ckAllFirms = companies.map(c => {
    const answers = getAnswers(c.id);
    const scores  = calculateAllScores(answers);
    return { ...c, scores };
  });

  if (ckAllFirms.length === 0) {
    $id('ck-firm-grid').innerHTML =
      `<div class="ck-empty-state" style="grid-column:1/-1;">
         <div class="ck-empty-state-icon">🏭</div>
         <div class="ck-empty-state-title">Tamamlanmış Firma Yok</div>
         <div class="ck-empty-state-desc">
           Karşılaştırma için en az 2 firmanın D3A değerlendirmesinin
           tamamlanmış olması gerekir.
         </div>
         <a href="firmalar.html" class="btn btn-primary mt-md" style="margin-top:16px;display:inline-flex;">← Firmalar</a>
       </div>`;
    return;
  }

  // URL'den önceden seçili firma varsa yükle (ör: ?firmalar=1,3,5)
  const param = new URLSearchParams(window.location.search).get('firmalar');
  if (param) {
    const ids = param.split(',').map(Number).filter(Boolean);
    ids.slice(0, CK_MAX_FIRMS).forEach(id => {
      if (ckAllFirms.find(f => f.id === id)) ckSelected.push(id);
    });
  }

  renderFirmGrid();
  renderSelectedBar();
  renderResults();
}

/* ═══════════════════════════════════════
   FİRMA SEÇİCİ
═══════════════════════════════════════ */

function renderFirmGrid() {
  const grid = $id('ck-firm-grid');
  if (!grid) return;

  grid.innerHTML = ckAllFirms.map(firm => {
    const isSelected = ckSelected.includes(firm.id);
    const colorIdx   = ckSelected.indexOf(firm.id);
    const color      = colorIdx >= 0 ? CK_COLORS[colorIdx] : CK_COLORS[0];
    const isDisabled = !isSelected && ckSelected.length >= CK_MAX_FIRMS;
    const overall    = firm.scores.overall || 0;
    const pct        = ((overall / 4) * 100).toFixed(0);

    return `
      <div
        class="ck-firm-card${isSelected ? ' selected' : ''}${isDisabled ? ' disabled' : ''}"
        onclick="toggleFirmSelection(${firm.id})"
        role="checkbox"
        aria-checked="${isSelected}"
        aria-label="${escCk(firm.name)}"
        tabindex="0"
        onkeydown="if(event.key==='Enter'||event.key===' ')toggleFirmSelection(${firm.id})"
      >
        <div class="ck-card-accent" style="background:${isSelected ? color : 'transparent'};"></div>
        <div class="ck-card-top">
          <div class="ck-card-name">${escCk(firm.name)}</div>
          <div class="ck-card-check" style="${isSelected ? `background:${color};` : ''}">
            ${isSelected ? '✓' : ''}
          </div>
        </div>
        <div class="ck-card-meta">${escCk(firm.sector)} &bull; ${escCk(firm.city)}</div>
        <div class="ck-card-score">
          <span class="ck-card-score-val" style="color:${getLevelColor(overall)}">${fmtScore(overall)}</span>
          <div class="ck-card-score-bar">
            <div class="ck-card-score-fill" style="width:${pct}%;background:${getLevelColor(overall)};"></div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Hint güncelle
  const hintEl = $id('ck-selector-hint');
  if (hintEl) {
    const remaining = CK_MAX_FIRMS - ckSelected.length;
    hintEl.innerHTML = ckSelected.length === 0
      ? `Karşılaştırmak istediğiniz firmaları seçin <strong>(maks. ${CK_MAX_FIRMS})</strong>`
      : `<strong>${ckSelected.length} firma seçildi</strong> — ${remaining > 0 ? `${remaining} daha ekleyebilirsiniz` : 'Maksimuma ulaştınız'}`;
  }
}

/* ─── SEÇİM TOGgle ─── */

function toggleFirmSelection(id) {
  const idx = ckSelected.indexOf(id);
  if (idx >= 0) {
    // Seçimi kaldır
    ckSelected.splice(idx, 1);
  } else {
    if (ckSelected.length >= CK_MAX_FIRMS) return;
    ckSelected.push(id);
  }

  renderFirmGrid();
  renderSelectedBar();
  renderResults();
}

/* ─── SEÇİLEN BAR ─── */

function renderSelectedBar() {
  const bar = $id('ck-selected-bar');
  if (!bar) return;

  if (ckSelected.length === 0) {
    bar.innerHTML = `<span class="ck-empty-hint">Henüz firma seçilmedi — yukarıdan seçim yapın</span>`;
    return;
  }

  bar.innerHTML = ckSelected.map((id, i) => {
    const firm  = ckAllFirms.find(f => f.id === id);
    const color = CK_COLORS[i];
    return `
      <span
        class="ck-selected-chip"
        style="background:${color}18;border-color:${color}44;color:${color};"
      >
        <span class="ck-selected-chip-dot" style="background:${color};"></span>
        ${escCk(firm?.name || '?')}
      </span>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   SONUÇLAR
═══════════════════════════════════════ */

function renderResults() {
  const hasEnough = ckSelected.length >= 2;

  $id('ck-empty-state').classList.toggle('hidden', hasEnough);
  $id('ck-radar-section').classList.toggle('hidden', !hasEnough);
  $id('ck-table-section').classList.toggle('hidden', !hasEnough);
  $id('ck-ranking-section').classList.toggle('hidden', !hasEnough);
  $id('ck-footer').classList.toggle('hidden', !hasEnough);
  $id('btn-pdf').classList.toggle('hidden', !hasEnough);

  if (!hasEnough) {
    if (ckRadarChart) { ckRadarChart.destroy(); ckRadarChart = null; }
    return;
  }

  renderRadar();
  renderScoreTable();
  renderRanking();
}

/* ─── RADAR GRAFİĞİ ─── */

function renderRadar() {
  const canvas = $id('ck-radar-chart');
  if (!canvas) return;

  if (ckRadarChart) { ckRadarChart.destroy(); ckRadarChart = null; }

  const labels = DIMENSIONS.map(d => d.shortLabel || d.label);

  const datasets = ckSelected.map((id, i) => {
    const firm  = ckAllFirms.find(f => f.id === id);
    const color = CK_COLORS[i];
    const data  = DIMENSIONS.map(d => firm.scores[d.key] || 0);

    return {
      label:                firm.name,
      data,
      backgroundColor:      hexToRgba(color, 0.08),
      borderColor:          color,
      pointBackgroundColor: color,
      pointRadius:          4,
      borderWidth:          2
    };
  });

  // Türkiye ortalaması dataset'i ekle (referans)
  datasets.push({
    label:                'TR Ort.',
    data:                 DIMENSIONS.map(d => TR_AVERAGES[d.key] || 0),
    backgroundColor:      'rgba(148,163,184,0.04)',
    borderColor:          '#475569',
    pointBackgroundColor: '#475569',
    pointRadius:          3,
    borderDash:           [4, 4],
    borderWidth:          1.5
  });

  ckRadarChart = new Chart(canvas, {
    type: 'radar',
    data: { labels, datasets },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 4,
          ticks: {
            stepSize:      1,
            color:         '#64748b',
            font:          { size: 10, family: "'JetBrains Mono', monospace" },
            backdropColor: 'transparent'
          },
          grid:        { color: 'rgba(30,41,59,0.7)' },
          angleLines:  { color: 'rgba(30,41,59,0.7)' },
          pointLabels: { color: '#94a3b8', font: { size: 11 } }
        }
      },
      plugins: {
        legend: {
          display:  true,
          position: 'bottom',
          labels:   { color: '#94a3b8', padding: 16, font: { size: 11 }, boxWidth: 16 }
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

/* ─── BOYUT TABLOSU ─── */

function renderScoreTable() {
  const tbody = $id('ck-score-tbody');
  if (!tbody) return;

  const dimKeys    = DIMENSIONS.map(d => d.key);
  const allColumns = [...dimKeys, 'overall'];

  // Her sütun için en yüksek skoru bul
  const maxByCol = {};
  allColumns.forEach(key => {
    maxByCol[key] = Math.max(
      ...ckSelected.map(id => ckAllFirms.find(f => f.id === id)?.scores[key] || 0)
    );
  });

  tbody.innerHTML = ckSelected.map((id, i) => {
    const firm  = ckAllFirms.find(f => f.id === id);
    const color = CK_COLORS[i];

    const cells = allColumns.map(key => {
      const val    = firm.scores[key] || 0;
      const isBest = val > 0 && Math.abs(val - maxByCol[key]) < 0.001;
      const bg     = hexToRgba(getLevelColor(val), 0.12);
      const fg     = getLevelColor(val);
      return `
        <td>
          <span class="ck-score-cell${isBest ? ' best' : ''}"
                style="background:${bg};color:${fg};">
            ${fmtScore(val)}
          </span>
        </td>
      `;
    }).join('');

    return `
      <tr>
        <td>
          <div class="ck-firm-label">
            <div class="ck-firm-dot" style="background:${color};"></div>
            <span class="ck-firm-label-name" title="${escCk(firm.name)}">${escCk(firm.name)}</span>
          </div>
        </td>
        ${cells}
      </tr>
    `;
  }).join('');
}

/* ─── SIRALAMA ─── */

function renderRanking() {
  const list = $id('ck-ranking-list');
  if (!list) return;

  const sorted = [...ckSelected]
    .map((id, i) => ({ firm: ckAllFirms.find(f => f.id === id), color: CK_COLORS[i] }))
    .sort((a, b) => (b.firm.scores.overall || 0) - (a.firm.scores.overall || 0));

  list.innerHTML = sorted.map(({ firm, color }, rank) => {
    const overall = firm.scores.overall || 0;
    const pct     = ((overall / 4) * 100).toFixed(1);
    const rankCls = rank === 0 ? 'top1' : rank === 1 ? 'top2' : rank === 2 ? 'top3' : '';
    const medal   = rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : '';

    return `
      <div class="ck-rank-card">
        <div class="ck-rank-num ${rankCls}">${medal || rank + 1}</div>

        <div class="ck-rank-info">
          <div class="ck-rank-name">
            <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;flex-shrink:0;"></span>
            ${escCk(firm.name)}
          </div>
          <div class="ck-rank-sector">${escCk(firm.sector)} &bull; ${escCk(firm.city)}</div>
          <div class="ck-rank-bar-row">
            <div class="ck-rank-bar-track">
              <div class="ck-rank-bar-fill" style="width:${pct}%;background:${color};"></div>
            </div>
            <span style="font-size:.72rem;color:var(--text-muted);min-width:36px;text-align:right;">%${pct}</span>
          </div>
        </div>

        <div class="ck-rank-score-block">
          <div class="ck-rank-score-val" style="color:${getLevelColor(overall)}">${fmtScore(overall)}</div>
          <div class="ck-rank-score-label">${getLevelLabel(overall)}</div>
        </div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   PDF
═══════════════════════════════════════ */

function downloadCKPDF() {
  const element  = $id('pdf-ck-content');
  const filename = `D3A_CokluKarsilastirma_${todayCompact()}.pdf`;

  const btn  = $id('btn-pdf');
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
      jsPDF:       { unit: 'mm', format: 'a4', orientation: 'landscape' },
      pagebreak:   { mode: 'css', avoid: '.ck-rank-card, .ck-radar-wrap' }
    }).from(element).save().then(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    }).catch(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    });
  }, 400);
}

/* ═══════════════════════════════════════
   YARDIMCILAR
═══════════════════════════════════════ */

/**
 * Hex rengi rgba'ya çevirir.
 * @param {string} hex - '#3b82f6'
 * @param {number} alpha
 * @returns {string}
 */
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * HTML kaçışı (yerel — utils.js escHtml ile çakışmayı önler).
 * @param {string} str
 * @returns {string}
 */
function escCk(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   BAŞLANGIÇ
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', initCokluKarsilastirma);
